import { beforeEach, describe, expect, test } from "vitest";
import { db, LoSientoDB } from "./db";
import { create, update } from "./repo";
import { collapse, pullShared, pushOutbox, toServer, type SyncApi } from "./sync";
import { moveLocalData } from "./account";
import type { PartnerMember, PartnerSession } from "./types";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const ctx = { userId: "user-a", householdId: "home" };

function fakeApi(over: Partial<SyncApi> = {}) {
  const sent: { table: string; rows: Record<string, unknown>[] }[] = [];
  const api: SyncApi = {
    upsert: async (table, rows) => void sent.push({ table, rows }),
    members: async () => [],
    partnerSessions: async () => [],
    machines: async () => [],
    partnerDoubts: async () => [],
    myDoubtReplies: async () => [],
    reactionsTo: async () => [],
    ...over,
  };
  return { api, sent };
}

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("mapping", () => {
  test("personal rows swap profile_id for user_id; machines get the household", () => {
    expect(toServer("food_logs", { id: "1", profile_id: "p", text: "x", extra: undefined }, ctx)).toEqual({ id: "1", text: "x", user_id: "user-a" });
    expect(toServer("gym_machines", { id: "m" }, ctx)).toEqual({ id: "m", household_id: "home" });
    expect(toServer("gym_machines", { id: "m" }, { ...ctx, householdId: null })).toBeNull();
    expect(toServer("profiles", { id: "p", user_id: null }, ctx)).toEqual({ id: "p", user_id: "user-a" });
  });

  test("collapse keeps the latest change per row", () => {
    const e = (id: string, row: string, at: string, v: number) => ({ id, table: "food_logs" as const, row_id: row, op: "upsert" as const, payload: { id: row, v }, created_at: at });
    const groups = collapse([e("1", "r", "a", 1), e("2", "r", "b", 2), e("3", "s", "c", 3)]);
    expect(groups.get("food_logs")).toEqual({ ids: ["1", "2", "3"], rows: [{ id: "r", v: 2 }, { id: "s", v: 3 }] });
  });
});

describe("pushOutbox", () => {
  test("sends profiles first and empties the outbox", async () => {
    const p = await create("profiles", profile);
    await create("food_logs", { profile_id: p.id, eaten_at: "2026-12-14T05:00:00Z", text: "x", items: [], kcal: 1, protein_g: 1, source: "manual", status: "ok", corrected: false });
    await update("profiles", p.id, { display_name: "Sammy" });
    const { api, sent } = fakeApi();
    const r = await pushOutbox(api, ctx);
    expect(r).toEqual({ sent: 3, left: 0 });
    expect(sent.map((s) => s.table)).toEqual(["profiles", "food_logs"]);
    expect(sent[0]!.rows).toHaveLength(1);
    expect(sent[0]!.rows[0]).toMatchObject({ display_name: "Sammy", user_id: "user-a" });
  });

  test("offline or a server error keeps everything for later", async () => {
    await create("profiles", profile);
    const { api } = fakeApi({ upsert: async () => Promise.reject(new Error("offline")) });
    expect(await pushOutbox(api, ctx)).toEqual({ sent: 0, left: 1 });
  });

  test("machines wait until the household is known", async () => {
    await create("gym_machines", { machine_id: "leg_press_machine", status: "found", miss_count: 0, photo_path: null });
    const { api, sent } = fakeApi();
    expect(await pushOutbox(api, { ...ctx, householdId: null })).toEqual({ sent: 0, left: 1 });
    expect(sent).toHaveLength(0);
  });
});

describe("pullShared", () => {
  const partner = (share: boolean): PartnerMember => ({ user_id: "user-b", display_name: "Bo", share_with_partner: share });
  const session: PartnerSession = { id: "s1", user_id: "user-b", template: "A", variant: "full", finished_at: "2026-12-14T05:00:00Z" };

  test("partner data is cached while shared and removed as soon as it is hidden", async () => {
    await pullShared(fakeApi({ members: async () => [partner(true)], partnerSessions: async () => [session] }).api, ctx);
    expect(await db.partner_sessions.count()).toBe(1);

    let asked = false;
    await pullShared(fakeApi({ members: async () => [partner(false)], partnerSessions: async () => ((asked = true), [session]) }).api, ctx);
    expect(asked).toBe(false);
    expect(await db.partner_sessions.count()).toBe(0);
    expect((await db.partner_members.toArray())[0]!.share_with_partner).toBe(false);
  });

  test("someone who leaves the household leaves no cache behind", async () => {
    await pullShared(fakeApi({ members: async () => [partner(true)], partnerSessions: async () => [session], partnerDoubts: async () => [{ id: "d", user_id: "user-b", exercise_id: "leg_press", question: "?", reply: null, replied_at: null, created_at: "x" }] }).api, ctx);
    await pullShared(fakeApi().api, ctx);
    expect(await db.partner_sessions.count()).toBe(0);
    expect(await db.partner_doubts.count()).toBe(0);
  });

  test("shared machines: the newer change wins and takes the server id", async () => {
    const local = await create("gym_machines", { machine_id: "leg_press_machine", status: "not_found_yet", miss_count: 1, photo_path: null });
    const remote = { ...local, id: "server-id", status: "found" as const, miss_count: 0, updated_at: "2999-01-01T00:00:00Z", household_id: "home" };
    await pullShared(fakeApi({ machines: async () => [remote] }).api, ctx);
    const rows = await db.gym_machines.toArray();
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ id: "server-id", status: "found" });

    await pullShared(fakeApi({ machines: async () => [{ ...remote, status: "absent", updated_at: "2000-01-01T00:00:00Z" }] }).api, ctx);
    expect((await db.gym_machines.toArray())[0]!.status).toBe("found");
  });

  test("replies to my questions arrive", async () => {
    const p = await create("profiles", profile);
    const d = await create("doubts", { profile_id: p.id, exercise_id: "leg_press", question: "Back flat?", reply: null, replied_at: null });
    await pullShared(fakeApi({ myDoubtReplies: async () => [{ id: d.id, reply: "Yes", replied_at: "2999-01-01T00:00:00Z", updated_at: "2999-01-01T00:00:00Z" }] }).api, ctx);
    expect((await db.doubts.get(d.id))!.reply).toBe("Yes");
  });
});

describe("first login", () => {
  test("moves pre-login data into the account database and links the profile", async () => {
    const before = new LoSientoDB("move-from");
    await before.open();
    await before.profiles.add({ ...profile, id: "p1", created_at: "x", updated_at: "x", deleted_at: null });
    await before.food_logs.add({ id: "f1", profile_id: "p1", eaten_at: "x", text: "x", items: [], kcal: 1, protein_g: 1, source: "manual", status: "ok", corrected: false, created_at: "x", updated_at: "x", deleted_at: null });
    before.close();

    await moveLocalData("move-from", "move-to", "user-a");

    const after = new LoSientoDB("move-to");
    await after.open();
    expect((await after.profiles.get("p1"))!.user_id).toBe("user-a");
    expect(await after.food_logs.count()).toBe(1);
    expect((await after.outbox.toArray()).some((o) => o.table === "profiles")).toBe(true);
    after.close();
    expect(await LoSientoDB.exists("move-from")).toBe(false);
  });
});
