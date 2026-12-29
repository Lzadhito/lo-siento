import { beforeEach, describe, expect, test, vi } from "vitest";
import { db, SideQuestDB } from "./db";
import { clock, create, update } from "./repo";
import { collapse, fromServer, pullOwn, pullProfile, pullShared, pushOutbox, RefusedError, toServer, wasRestored, type SyncApi } from "./sync";
import { moveLocalData } from "./account";
import type { FeedItem, FriendEntry, TableName } from "./types";

const profile = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
const ctx = { userId: "user-a", householdId: "home" };

function fakeApi(over: Partial<SyncApi> = {}) {
  const sent: { table: string; rows: Record<string, unknown>[] }[] = [];
  const api: SyncApi = {
    upsert: async (table, rows) => void sent.push({ table, rows }),
    machines: async () => [],
    friends: async () => [],
    friendFeed: async () => [],
    friendMoves: async () => [],
    friendLevelUps: async () => [],
    friendQuiet: async () => [],
    trainInvites: async () => [],
    races: async () => [],
    pokes: async () => [],
    answerPoke: async () => {},
    togetherDays: async () => [],
    myDoubtReplies: async () => [],
    reactions: async () => [],
    ownRows: async () => [],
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

  test("a class goes up as the account's and comes back as the profile's (FB-026)", () => {
    const row = { id: "c", profile_id: "p", done_on: "2026-12-16", done_at: "2026-12-16T05:00:00.000Z", body_parts: ["full"] };
    const up = toServer("class_logs", row, ctx)!;
    expect(up).toEqual({ id: "c", user_id: "user-a", done_on: "2026-12-16", done_at: "2026-12-16T05:00:00.000Z", body_parts: ["full"] });
    expect(fromServer("class_logs", { ...up, done_at: "2026-12-16T05:00:00+00:00" }, "p")).toEqual(row);
  });

  test("collapse keeps the latest change per row", () => {
    const e = (id: string, row: string, at: string, v: number) => ({ id, table: "food_logs" as const, row_id: row, op: "upsert" as const, payload: { id: row, v }, created_at: at });
    const groups = collapse([e("1", "r", "a", 1), e("2", "r", "b", 2), e("3", "s", "c", 3)]);
    expect(groups.get("food_logs")).toEqual({ ids: ["1", "2", "3"], rows: [{ id: "r", v: 2 }, { id: "s", v: 3 }] });
  });
});

describe("restore", () => {
  const at = "2026-12-10T05:00:00+00:00";
  const stamps = { created_at: at, updated_at: at, deleted_at: null };
  const serverProfile = { ...profile, ...stamps, id: "server-p", user_id: "user-a", household_id: "home", level: null, who: null };
  const session = { ...stamps, id: "s1", user_id: "user-a", template: "A", variant: "full", started_at: at, finished_at: "2026-12-10T06:00:00.5+00:00", soreness: null, back_note: null, low_energy: null, focus: null };
  const setting = (id: string, over: object = {}) => ({ ...stamps, id, user_id: "user-a", exercise_id: "leg_press", current_weight_kg: 40, calibrated: true, seat_note: null, photo_path: null, ...over });

  /** A tiny server: rows per table, asked for by owner and time. */
  function server(tables: Partial<Record<TableName, Record<string, unknown>[]>>) {
    const asked: { table: TableName; since: string | null }[] = [];
    const f = fakeApi({
      ownRows: async (table, userId, since) => {
        asked.push({ table, since });
        return (tables[table] ?? []).filter((r) => r.user_id === userId && (!since || Date.parse(r.updated_at as string) >= Date.parse(since)));
      },
    });
    return { ...f, asked, tables };
  }

  test("server rows become local rows: same time format, no server-only columns, unset stays unset", () => {
    const row = fromServer("workout_sessions", session, "p");
    expect(row).toMatchObject({ id: "s1", profile_id: "p", started_at: "2026-12-10T05:00:00.000Z", finished_at: "2026-12-10T06:00:00.500Z", deleted_at: null });
    expect(row).not.toHaveProperty("user_id");
    expect(row).not.toHaveProperty("focus");
    expect(row).not.toHaveProperty("low_energy");
  });

  test("an empty phone gets the profile and history, and has nothing to send back", async () => {
    const s = server({ profiles: [serverProfile], workout_sessions: [session], exercise_settings: [setting("x1")] });
    expect(await wasRestored()).toBe(false);
    expect(await pullProfile(s.api, "user-a")).toEqual({ householdId: "home" });
    await pullOwn(s.api, "user-a");
    expect(await db.profiles.get("server-p")).toMatchObject({ display_name: "Sam", user_id: "user-a" });
    expect(await db.workout_sessions.get("s1")).toMatchObject({ profile_id: "server-p" });
    expect(await db.exercise_settings.count()).toBe(1);
    expect(await db.outbox.count()).toBe(0);
    expect(await wasRestored()).toBe(true);
  });

  test("the next pull asks only for recent changes", async () => {
    const s = server({ profiles: [serverProfile], workout_sessions: [session] });
    await pullProfile(s.api, "user-a");
    await pullOwn(s.api, "user-a");
    s.asked.length = 0;
    await pullOwn(s.api, "user-a");
    expect(s.asked.find((a) => a.table === "workout_sessions")!.since).toBe("2026-12-03T05:00:00.000Z");
    expect(s.asked.find((a) => a.table === "food_logs")!.since).toBeNull();
  });

  test("setup done again on a new phone: the account's profile stays, the new logs move to it", async () => {
    const guest = await create("profiles", { ...profile, display_name: "Guest" });
    const log = await create("food_logs", { profile_id: guest.id, eaten_at: "2026-12-14T05:00:00Z", text: "x", items: [], kcal: 1, protein_g: 1, source: "manual", status: "ok", corrected: false });
    const s = server({ profiles: [serverProfile] });
    await pullProfile(s.api, "user-a");
    expect((await db.profiles.toArray()).map((p) => p.id)).toEqual(["server-p"]);
    expect((await db.food_logs.get(log.id))!.profile_id).toBe("server-p");
    expect(await pushOutbox(s.api, ctx)).toEqual({ sent: 1, left: 0 });
    expect(s.sent.map((x) => x.table)).toEqual(["food_logs"]);
  });

  test("a brand new account keeps the profile made on this phone", async () => {
    const p = await create("profiles", profile);
    const s = server({});
    expect(await pullProfile(s.api, "user-a")).toEqual({ householdId: null });
    expect(await db.profiles.get(p.id)).toBeTruthy();
  });

  test("a change waiting to be sent is not overwritten; a delete from another phone arrives", async () => {
    const s = server({ profiles: [serverProfile], workout_sessions: [session, { ...session, id: "s2" }] });
    await pullProfile(s.api, "user-a");
    await pullOwn(s.api, "user-a");
    await update("workout_sessions", "s1", { back_note: "mine" });
    const later = "2999-01-01T00:00:00+00:00";
    s.tables.workout_sessions = [{ ...session, back_note: "theirs", updated_at: later }, { ...session, id: "s2", deleted_at: later, updated_at: later }];
    await pullOwn(s.api, "user-a");
    expect((await db.workout_sessions.get("s1"))!.back_note).toBe("mine");
    expect((await db.workout_sessions.get("s2"))!.deleted_at).not.toBeNull();
  });

  test("guest and account both saved a load for one machine: the calibrated one stays, the other is deleted everywhere", async () => {
    const guest = await create("profiles", profile);
    const mine = await create("exercise_settings", { profile_id: guest.id, exercise_id: "leg_press", current_weight_kg: 20, calibrated: false, seat_note: null, photo_path: null });
    const s = server({ profiles: [serverProfile], exercise_settings: [setting("x1")] });
    await pullProfile(s.api, "user-a");
    await pullOwn(s.api, "user-a");
    expect((await db.exercise_settings.toArray()).filter((r) => !r.deleted_at).map((r) => r.id)).toEqual(["x1"]);
    expect((await db.outbox.toArray()).some((o) => o.row_id === mine.id && o.op === "delete")).toBe(true);
  });

  test("a restore that breaks halfway isn't marked done and picks up again", async () => {
    const s = server({ profiles: [serverProfile], workout_sessions: [session] });
    await pullProfile(s.api, "user-a");
    const own = s.api.ownRows;
    s.api.ownRows = async (t, u, since) => (t === "food_logs" ? Promise.reject(new Error("offline")) : own(t, u, since));
    await expect(pullOwn(s.api, "user-a")).rejects.toThrow("offline");
    expect(await wasRestored()).toBe(false);
    s.api.ownRows = own;
    await pullOwn(s.api, "user-a");
    expect(await wasRestored()).toBe(true);
    expect(await db.workout_sessions.count()).toBe(1);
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

  test("the last of many changes in the same millisecond is the one that goes out", async () => {
    const frozen = vi.spyOn(clock, "now").mockReturnValue("2026-12-20T01:00:00.000Z");
    const p = await create("profiles", profile);
    for (let i = 0; i < 20; i++) await update("profiles", p.id, { display_name: `Sam ${i}` });
    frozen.mockRestore();
    const { api, sent } = fakeApi();
    await pushOutbox(api, ctx);
    expect(sent[0]!.rows).toMatchObject([{ display_name: "Sam 19" }]);
  });

  test("offline or a server error keeps everything for later", async () => {
    await create("profiles", profile);
    const { api } = fakeApi({ upsert: async () => Promise.reject(new Error("offline")) });
    expect(await pushOutbox(api, ctx)).toEqual({ sent: 0, left: 1 });
  });

  test("a cheer the server refuses is dropped, so the rest still goes (FB-049)", async () => {
    const cheer = (session_id: string) => create("reactions", { from_user: "user-a", to_user: "user-b", session_id, emoji: "✋" });
    await cheer("gone");
    await cheer("ok");
    const arrived: unknown[] = [];
    const { api } = fakeApi({
      upsert: async (_t, rows) => {
        if (rows.some((r) => r.session_id === "gone")) throw new RefusedError("row-level security");
        arrived.push(...rows);
      },
    });
    expect((await pushOutbox(api, ctx)).left).toBe(0);
    expect(arrived).toMatchObject([{ session_id: "ok" }]);
  });

  test("an answer goes up as an answer, my own question as a row", async () => {
    const stamps = { created_at: "2026-12-20T01:00:00Z", updated_at: "2026-12-20T01:00:00Z", deleted_at: null };
    await db.pokes.put({ id: "k1", from_user: "user-b", to_user: "user-a", line_id: 0, day: "2026-12-20", kind: "gym", ...stamps });
    await update("pokes", "k1", { answer: "later" });
    await create("pokes", { from_user: "user-a", to_user: "user-b", line_id: 0, day: "2026-12-20", kind: "walk" });
    const answers: unknown[] = [];
    const { api, sent } = fakeApi({ answerPoke: async (...a) => void answers.push(a) });
    expect((await pushOutbox(api, ctx)).left).toBe(0);
    expect(answers).toEqual([["k1", "later"]]);
    expect(sent.flatMap((s) => s.rows)).toMatchObject([{ to_user: "user-b", kind: "walk" }]);
  });

  test("offline keeps a cheer for later", async () => {
    await create("reactions", { from_user: "user-a", to_user: "user-b", session_id: "s", emoji: "✋" });
    const { api } = fakeApi({ upsert: async () => Promise.reject(new Error("offline")) });
    expect((await pushOutbox(api, ctx)).left).toBe(1);
  });

  test("machines wait until the household is known", async () => {
    await create("gym_machines", { machine_id: "leg_press_machine", status: "found", miss_count: 0, photo_path: null });
    const { api, sent } = fakeApi();
    expect(await pushOutbox(api, { ...ctx, householdId: null })).toEqual({ sent: 0, left: 1 });
    expect(sent).toHaveLength(0);
  });
});

describe("pullShared", () => {
  const friend = (status: FriendEntry["status"] = "active"): FriendEntry => ({ friendship_id: "f1", user_id: "user-b", display_name: "Bo", status, since: "x" });
  const item: FeedItem = { session_id: "s1", user_id: "user-b", display_name: "Bo", template: "A", variant: "full", finished_at: "2026-12-14T05:00:00Z", exercises: 4, sets: 12 };

  test("friends' classes and walks join the feed, only as a kind (FB-049)", async () => {
    const move = { session_id: "w1", user_id: "user-b", display_name: "Bo", kind: "walk" as const, finished_at: "2026-12-14T06:00:00Z" };
    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [item], friendMoves: async () => [move] }).api, ctx);
    expect((await db.friend_feed.toArray()).map((f) => [f.session_id, f.kind])).toEqual([["s1", undefined], ["w1", "walk"]]);
  });

  test("friend feed is cached, and gone as soon as they unfriend or stop sharing", async () => {
    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [item] }).api, ctx);
    expect(await db.friend_feed.count()).toBe(1);
    expect(await db.friend_list.count()).toBe(1);

    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [] }).api, ctx);
    expect(await db.friend_feed.count()).toBe(0);

    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [item] }).api, ctx);
    await pullShared(fakeApi().api, ctx);
    expect(await db.friend_feed.count()).toBe(0);
    expect(await db.friend_list.count()).toBe(0);
  });

  test("races are kept only with friends, and replaced each time (FB-083)", async () => {
    const race = { id: "r1", user_id: friend().user_id, goal: 5, my_turn: false, started_on: "2026-12-20", mine: 1, theirs: 2, finished_on: null, result: null };
    await pullShared(fakeApi({ friends: async () => [friend()], races: async () => [race, { ...race, id: "r2", user_id: "zed" }] }).api, ctx);
    expect(await db.races.toArray()).toEqual([race]);
    await pullShared(fakeApi({ friends: async () => [friend()] }).api, ctx);
    expect(await db.races.count()).toBe(0);
  });

  test("invites are kept only from friends, and replaced each time (FB-083)", async () => {
    const invite = { id: "i1", user_id: friend().user_id, mine: true, kind: "gym" as const, day: "2026-12-22", part: "morning" as const, answer: null };
    await pullShared(fakeApi({ friends: async () => [friend()], trainInvites: async () => [invite, { ...invite, id: "i2", user_id: "zed" }] }).api, ctx);
    expect(await db.train_invites.toArray()).toEqual([invite]);
    await pullShared(fakeApi({ friends: async () => [friend()] }).api, ctx);
    expect(await db.train_invites.count()).toBe(0);
  });

  test("levels and quiet friends are joined to the caches, and gone when the server stops naming them (FB-083)", async () => {
    const level_ups = [{ group: "legs", level: 4 }];
    const quiet = { friendLevelUps: async () => [{ session_id: item.session_id, user_id: item.user_id, level_ups }], friendQuiet: async () => [{ user_id: friend().user_id, last_day: "2026-12-10" }] };
    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [item], ...quiet }).api, ctx);
    expect((await db.friend_feed.toArray())[0]).toMatchObject({ level_ups });
    expect((await db.friend_list.toArray())[0]).toMatchObject({ quiet_since: "2026-12-10" });
    await pullShared(fakeApi({ friends: async () => [friend()], friendFeed: async () => [item] }).api, ctx);
    expect((await db.friend_feed.toArray())[0]).not.toHaveProperty("level_ups");
    expect((await db.friend_list.toArray())[0]).not.toHaveProperty("quiet_since");
  });

  test("feed items from someone who is not an active friend are never cached", async () => {
    await pullShared(fakeApi({ friends: async () => [friend("pending")], friendFeed: async () => [item] }).api, ctx);
    expect(await db.friend_feed.count()).toBe(0);
  });

  test("pokes to me arrive", async () => {
    const poke = { id: "k1", from_user: "user-b", to_user: "user-a", line_id: 1, day: "2026-12-20", created_at: "x", updated_at: "x", deleted_at: null };
    await pullShared(fakeApi({ pokes: async () => [poke] }).api, ctx);
    expect(await db.pokes.get("k1")).toMatchObject({ from_user: "user-b" });
  });

  test("Together days are replaced on every fetch, and only kept for active friends", async () => {
    const day = { day: "2026-12-20", user_id: "user-b", display_name: "Bo" };
    await pullShared(fakeApi({ friends: async () => [friend()], togetherDays: async () => [day, { ...day, user_id: "zed" }] }).api, ctx);
    expect(await db.together_days.toArray()).toEqual([day]);
    await pullShared(fakeApi().api, ctx);
    expect(await db.together_days.count()).toBe(0);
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
    const before = new SideQuestDB("move-from");
    await before.open();
    await before.profiles.add({ ...profile, id: "p1", created_at: "x", updated_at: "x", deleted_at: null });
    await before.food_logs.add({ id: "f1", profile_id: "p1", eaten_at: "x", text: "x", items: [], kcal: 1, protein_g: 1, source: "manual", status: "ok", corrected: false, created_at: "x", updated_at: "x", deleted_at: null });
    before.close();

    await moveLocalData("move-from", "move-to", "user-a");

    const after = new SideQuestDB("move-to");
    await after.open();
    expect((await after.profiles.get("p1"))!.user_id).toBe("user-a");
    expect(await after.food_logs.count()).toBe(1);
    expect((await after.outbox.toArray()).some((o) => o.table === "profiles")).toBe(true);
    after.close();
    expect(await SideQuestDB.exists("move-from")).toBe(false);
  });
});
