import "fake-indexeddb/auto";
import { beforeEach, describe, expect, test } from "vitest";
import { keepAccountData, keepPhoneData, settleAccount } from "./account";
import { ACTIVE_ACCOUNT_KEY, BASE_DB_NAME, db, dbNameFor, SideQuestDB } from "./db";
import { create, softDelete } from "./repo";
import { pushOutbox, type SyncApi } from "./sync";
import type { TableName } from "./types";

const me = "user-a";
const at = "2026-12-10T05:00:00+00:00";
const stamps = { created_at: at, updated_at: at, deleted_at: null };
const person = {
  user_id: null, household_id: null, display_name: "Guest", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false, share_with_friends: true, share_progress: true,
};
const meal = (text: string) => ({ eaten_at: "2026-12-14T05:00:00Z", text, items: [], kcal: 1, protein_g: 1, source: "manual" as const, status: "ok" as const, corrected: false });
const onServer = {
  profiles: [{ ...person, ...stamps, id: "acc-p", user_id: me, household_id: "h1", display_name: "Account", avatar: "fox", share_with_friends: false, share_progress: false }],
  food_logs: [{ ...stamps, ...meal("old"), id: "f-old", user_id: me }, { ...stamps, ...meal("gone"), id: "f-gone", user_id: me, deleted_at: at }],
  class_logs: [{ ...stamps, id: "c-old", user_id: me, done_on: "2026-12-09", done_at: at, class_type: "yoga", custom_name: null, body_parts: ["full"], duration_min: 60, effort: "easy", note: null }],
};

/** A tiny server that keeps what it is sent. */
function server(tables: Partial<Record<TableName, Record<string, unknown>[]>> = {}, offline = false) {
  const store = structuredClone(tables);
  const api = {
    ownRows: async (t: TableName) => {
      if (offline) throw new Error("offline");
      return store[t] ?? [];
    },
    machines: async () => [{ ...stamps, id: "m-server", machine_id: "leg_press", status: "found", miss_count: 0, photo_path: null }],
    upsert: async (t: TableName, rows: Record<string, unknown>[]) => {
      const kept = (store[t] ?? []).filter((r) => !rows.some((n) => n.id === r.id));
      store[t] = [...kept, ...rows];
    },
  } as unknown as SyncApi;
  return { api, live: (t: TableName) => (store[t] ?? []).filter((r) => !r.deleted_at), all: (t: TableName) => store[t] ?? [] };
}

async function accountDb<T>(read: (d: SideQuestDB) => Promise<T>): Promise<T> {
  const d = new SideQuestDB(dbNameFor(me));
  await d.open();
  try {
    return await read(d);
  } finally {
    d.close();
  }
}
async function guest(logged = true) {
  const p = await create("profiles", person);
  if (logged) await create("food_logs", { ...meal("new"), profile_id: p.id });
  return p;
}
const active = () => localStorage.getItem(ACTIVE_ACCOUNT_KEY);

beforeEach(async () => {
  localStorage.clear();
  db.close();
  await SideQuestDB.delete(BASE_DB_NAME);
  await SideQuestDB.delete(dbNameFor(me));
  await db.open();
});

describe("settleAccount", () => {
  test("new account: the phone's data moves in without a question", async () => {
    const p = await guest();
    expect(await settleAccount(server().api, me)).toBe("reload");
    expect(active()).toBe(me);
    expect(await accountDb((d) => d.profiles.get(p.id))).toMatchObject({ user_id: me });
    expect(await accountDb((d) => d.food_logs.count())).toBe(1);
  });

  test("only setup answers on the phone: the account opens, and the guest data is not sent", async () => {
    await guest(false);
    expect(await settleAccount(server(onServer).api, me)).toBe("reload");
    expect(await SideQuestDB.exists(BASE_DB_NAME)).toBe(false);
    expect(await accountDb((d) => d.outbox.count())).toBe(0);
  });

  test("an empty phone opens the account without asking the server", async () => {
    expect(await settleAccount(server({}, true).api, me)).toBe("reload");
    expect(active()).toBe(me);
  });

  test("both have data: previews of each, and nothing changes", async () => {
    await guest();
    const s = server(onServer);
    expect(await settleAccount(s.api, me)).toEqual({
      account: { name: "Account", avatar: "fox", workouts: 1, lastWorkout: "2026-12-10T05:00:00.000Z", foodDays: 1, weightKg: 76, weighIns: 0 },
      phone: { name: "Guest", avatar: null, workouts: 0, lastWorkout: null, foodDays: 1, weightKg: 76, weighIns: 0 },
    });
    expect(active()).toBeNull();
    expect(await db.food_logs.count()).toBe(1);
    expect(s.live("food_logs").map((r) => r.id)).toEqual(["f-old"]);
  });

  test("no answer from the server: the phone keeps its data and stays a guest", async () => {
    await guest();
    await expect(settleAccount(server(onServer, true).api, me)).rejects.toThrow();
    expect(active()).toBeNull();
    expect(await db.food_logs.count()).toBe(1);
  });
});

describe("the pick", () => {
  test("account: the guest data and its unsent changes are gone from the phone", async () => {
    await guest();
    await keepAccountData(me);
    expect(active()).toBe(me);
    expect(await SideQuestDB.exists(BASE_DB_NAME)).toBe(false);
    expect(await accountDb((d) => d.outbox.count())).toBe(0);
  });

  test("phone: replaces the account's rows, and sharing stays as the account had it", async () => {
    const p = await guest();
    await softDelete("food_logs", (await create("food_logs", { ...meal("typo"), profile_id: p.id })).id);
    await create("gym_machines", { machine_id: "leg_press", status: "absent", miss_count: 2, photo_path: null });
    const s = server(onServer);
    const now = "2026-12-29T12:00:00.000Z";
    await keepPhoneData(s.api, me, now);
    expect(active()).toBe(me);
    expect(await SideQuestDB.exists(BASE_DB_NAME)).toBe(false);

    // The app now opens the account's database; send its outbox as sync would.
    const entries = await accountDb((d) => d.outbox.toArray());
    await db.open();
    await db.outbox.bulkPut(entries);
    expect((await pushOutbox(s.api, { userId: me, householdId: "h1" })).left).toBe(0);

    expect(s.all("profiles")).toHaveLength(1);
    expect(s.live("profiles")[0]).toMatchObject({ id: "acc-p", household_id: "h1", display_name: "Guest", avatar: null, share_with_friends: false, share_progress: false });
    expect(s.live("food_logs").map((r) => r.text)).toEqual(["new"]);
    expect(s.live("class_logs")).toEqual([]);
    // Every row is stamped now, so a second phone's "what changed lately" gets the old ones' delete and the new ones.
    expect(s.all("food_logs").filter((r) => r.id !== "f-gone").map((r) => r.updated_at)).toEqual([now, now]);
    expect(s.live("gym_machines").map((r) => [r.id, r.status])).toEqual([["m-server", "absent"]]);
  });

  test("phone, but the account can't be read: nothing changes", async () => {
    await guest();
    await expect(keepPhoneData(server(onServer, true).api, me)).rejects.toThrow();
    expect(active()).toBeNull();
    expect(await db.food_logs.count()).toBe(1);
  });

  test("a try that stopped halfway can be done again, or answered the other way", async () => {
    await guest();
    // What a stop right before the guest database is deleted leaves behind.
    await accountDb((d) => d.food_logs.put({ ...stamps, ...meal("half"), id: "half", profile_id: "x" }).then(() => d.outbox.put({ id: "o", table: "food_logs", row_id: "half", op: "delete", payload: {}, created_at: at })));
    const before = await db.food_logs.toArray();
    await keepPhoneData(server(onServer).api, me);
    expect(await accountDb((d) => d.food_logs.get("half"))).toBeUndefined();
    expect(await accountDb((d) => d.outbox.get("o"))).toBeUndefined();
    expect(await accountDb((d) => d.food_logs.get(before[0]!.id))).toMatchObject({ text: "new", profile_id: "acc-p" });
    await keepAccountData(me);
    expect(await accountDb((d) => d.outbox.count())).toBe(0);
  });
});
