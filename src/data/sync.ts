import { db } from "./db";
import { list, softDelete } from "./repo";
import { extraRows, pulledUpTo, pullSince, rowsToWrite } from "../domain/sync/merge";
import type { Answer } from "../domain/friends/ask";
import { fromMove, type LevelUp } from "../domain/friends/feed";
import type { BaseRow, ExerciseSetting, FeedItem, FriendEntry, GymMachine, Move, OutboxEntry, Profile, SkillQuestRow, TableName, TogetherDay, Race, TrainInvite, WeekPlan } from "./types";

/**
 * What sync needs from the server. The real one wraps Supabase (supabaseApi.ts); tests pass a fake.
 * Every call can fail when offline; failures leave the outbox untouched so nothing is lost.
 */
export interface SyncApi {
  upsert(table: TableName, rows: Record<string, unknown>[]): Promise<void>;
  machines(): Promise<(Omit<GymMachine, "household_id"> & { household_id?: string })[]>;
  /** F42: friends and requests both ways, the safe feed, pokes to and from me. */
  friends(): Promise<FriendEntry[]>;
  friendFeed(): Promise<FeedItem[]>;
  /** FB-049: friends' classes and walks, only the kind. */
  friendMoves(): Promise<Move[]>;
  /** FB-049: today and yesterday, where a friend and I both trained. */
  togetherDays(): Promise<TogetherDay[]>;
  /** FB-083: levels friends' workouts raised, and friends who have been quiet. */
  friendLevelUps(): Promise<{ session_id: string; user_id: string; level_ups: LevelUp[] }[]>;
  friendQuiet(): Promise<{ user_id: string; last_day: string }[]>;
  /** FB-083: invites to train together, mine and theirs. */
  trainInvites(): Promise<TrainInvite[]>;
  /** FB-083: my races, with both counts from the server. */
  races(): Promise<Race[]>;
  pokes(userId: string): Promise<Record<string, unknown>[]>;
  /** My answer to a friend's question. The server ignores one that comes too late. */
  answerPoke(id: string, answer: Answer): Promise<void>;
  myDoubtReplies(userId: string): Promise<{ id: string; reply: string | null; replied_at: string | null; updated_at: string }[]>;
  /** Cheers I sent and cheers sent to me. */
  reactions(userId: string): Promise<Record<string, unknown>[]>;
  /** My own rows of one table, soft-deleted ones included, changed at or after `since` (null: all of them). */
  ownRows(table: TableName, userId: string, since: string | null): Promise<Record<string, unknown>[]>;
}

/** The server's access rules said no. Trying again won't help, unlike a lost connection. */
export class RefusedError extends Error {}

export type SyncContext = { userId: string; householdId: string | null };

export const PERSONAL_TABLES = [
  "workout_sessions", "set_logs", "exercise_settings", "swaps", "pain_checks", "doubts",
  "food_logs", "my_foods", "body_metrics", "checkins", "rewards", "week_plans", "class_logs", "skill_quests",
] as const satisfies readonly TableName[];
const PERSONAL = new Set<TableName>(PERSONAL_TABLES);

/** Local row → server row. Local personal rows say `profile_id`; on the server they say `user_id`. */
export function toServer(table: TableName, row: Record<string, unknown>, ctx: SyncContext): Record<string, unknown> | null {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(row)) if (v !== undefined) out[k] = v;
  if (PERSONAL.has(table)) {
    delete out.profile_id;
    out.user_id = ctx.userId;
  }
  if (table === "profiles") out.user_id = ctx.userId;
  if (table === "gym_machines") {
    if (!ctx.householdId) return null; // no household yet: keep it local
    out.household_id = ctx.householdId;
  }
  if (table === "households") return null; // made by hand on the server
  return out;
}

/** Postgres writes times as "...+00:00" and trims zeros; the phone compares and sorts ISO "...Z" strings. */
const TIME_COLUMNS = ["created_at", "updated_at", "deleted_at", "started_at", "finished_at", "unlocked_at", "eaten_at", "claimed_at", "replied_at", "done_at"];
/** Columns the phone leaves out when unset (`?` in types.ts). On the server they are null. */
const OPTIONAL_COLUMNS = ["who", "tier", "level", "share_classes_with_friends", "workout_package", "custom_plan", "side_quests", "trophies", "low_energy", "focus", "weak_muscles", "too_easy", "next_focus", "level_ups", "permanent", "kcal_min", "kcal_max"];

/** Server row → local row: the reverse of `toServer`. Personal rows get the local profile's id back. */
export function fromServer(table: TableName, row: Record<string, unknown>, profileId: string): BaseRow & Record<string, unknown> {
  const out: Record<string, unknown> = { ...row };
  for (const c of TIME_COLUMNS) if (typeof out[c] === "string") out[c] = new Date(out[c]).toISOString();
  for (const c of OPTIONAL_COLUMNS) if (out[c] === null) delete out[c];
  if (PERSONAL.has(table)) {
    delete out.user_id;
    out.profile_id = profileId;
  }
  return out as BaseRow & Record<string, unknown>;
}

/** Keeps the last change per row, in outbox order (oldest first). */
export function collapse(entries: OutboxEntry[]): Map<TableName, { ids: string[]; rows: Record<string, unknown>[] }> {
  const latest = new Map<string, OutboxEntry>();
  for (const e of [...entries].sort((a, b) => a.created_at.localeCompare(b.created_at))) latest.set(`${e.table}/${e.row_id}`, e);
  const byTable = new Map<TableName, { ids: string[]; rows: Record<string, unknown>[] }>();
  for (const e of entries) {
    const group = byTable.get(e.table) ?? { ids: [], rows: [] };
    group.ids.push(e.id);
    if (latest.get(`${e.table}/${e.row_id}`) === e) group.rows.push(e.payload as Record<string, unknown>);
    byTable.set(e.table, group);
  }
  return byTable;
}

/**
 * Rows to a friend go one by one. By the time they are sent the friendship or the workout can be gone, and the server
 * then refuses that row for good: it is dropped, so it never holds up the rest of the outbox.
 */
const TO_FRIENDS = new Set<TableName>(["reactions", "pokes"]);

async function sendRows(api: SyncApi, table: TableName, rows: Record<string, unknown>[], me: string): Promise<void> {
  if (!TO_FRIENDS.has(table)) return api.upsert(table, rows);
  for (const row of rows) {
    try {
      // A question from a friend is their row: only my answer goes up.
      if (table === "pokes" && row.to_user === me) await api.answerPoke(row.id as string, row.answer as Answer);
      else await api.upsert(table, [row]);
    } catch (e) {
      if (!(e instanceof RefusedError)) throw e;
    }
  }
}

/** Profiles go first so the server knows the household before household rows arrive. */
const ORDER: TableName[] = ["profiles", "workout_sessions"];

/** Sends the outbox. Each table is one request; on success its entries are removed. Stops at the first failure. */
export async function pushOutbox(api: SyncApi, ctx: SyncContext): Promise<{ sent: number; left: number }> {
  const entries = await db.outbox.orderBy("created_at").toArray();
  const groups = collapse(entries);
  const tables = [...groups.keys()].sort((a, b) => {
    const ia = ORDER.indexOf(a);
    const ib = ORDER.indexOf(b);
    return (ia === -1 ? 99 : ia) - (ib === -1 ? 99 : ib);
  });
  let sent = 0;
  for (const table of tables) {
    const group = groups.get(table)!;
    const rows = group.rows.map((r) => toServer(table, r, ctx)).filter((r): r is Record<string, unknown> => r !== null);
    if (table === "gym_machines" && !ctx.householdId) continue;
    try {
      if (rows.length) await sendRows(api, table, rows, ctx.userId);
    } catch {
      break;
    }
    await db.outbox.bulkDelete(group.ids);
    sent += group.ids.length;
  }
  return { sent, left: await db.outbox.count() };
}

/** Latest updated_at wins (ARCHITECTURE.md). */
export const newer = (a: { updated_at: string }, b: { updated_at: string } | undefined) => !b || a.updated_at > b.updated_at;

/**
 * Fetches what others share with me. Friend data (F42) comes only from the server's safe functions and
 * replaces the caches each time, so an unfriend or "stop sharing" removes it from this phone at once
 * (ARCHITECTURE.md "removed from Dexie").
 */
export async function pullShared(api: SyncApi, ctx: SyncContext): Promise<void> {
  const quiet = new Map((await api.friendQuiet()).map((q) => [q.user_id, q.last_day]));
  const friends = (await api.friends()).map((f) => (quiet.has(f.user_id) ? { ...f, quiet_since: quiet.get(f.user_id) } : f));
  const levels = new Map((await api.friendLevelUps()).map((l) => [l.session_id, l.level_ups]));
  const sessions = (await api.friendFeed()).map((i) => (levels.has(i.session_id) ? { ...i, level_ups: levels.get(i.session_id) } : i));
  const feed = [...sessions, ...(await api.friendMoves()).map(fromMove)];
  const together = await api.togetherDays();
  const invites = await api.trainInvites();
  const races = await api.races();
  const active = new Set(friends.filter((f) => f.status === "active").map((f) => f.user_id));
  await db.transaction("rw", [db.friend_list, db.friend_feed, db.together_days, db.train_invites, db.races], async () => {
    await db.friend_list.clear();
    await db.friend_list.bulkPut(friends);
    await db.friend_feed.clear();
    await db.friend_feed.bulkPut(feed.filter((i) => active.has(i.user_id)));
    await db.races.clear();
    await db.races.bulkPut(races.filter((r) => active.has(r.user_id)));
    await db.train_invites.clear();
    await db.train_invites.bulkPut(invites.filter((i) => active.has(i.user_id)));
    await db.together_days.clear();
    await db.together_days.bulkPut(together.filter((t) => active.has(t.user_id)));
  });

  // Questions: mine come back with their answers, theirs as received. Not put in the outbox (they came from the server).
  for (const remote of await api.pokes(ctx.userId)) {
    const local = await db.pokes.get(remote.id as string);
    if (!local || newer(remote as { updated_at: string }, local)) await db.pokes.put(remote as never);
  }

  // Shared machines: merge, latest wins. Not put in the outbox (they came from the server).
  for (const remote of await api.machines()) {
    const local = await db.gym_machines.where("machine_id").equals(remote.machine_id).first();
    const { household_id: _h, ...row } = remote;
    if (!newer(row, local)) continue;
    // Take the server's id, so both phones end up updating the same row.
    if (local && local.id !== row.id) await db.gym_machines.delete(local.id);
    await db.gym_machines.put(row as GymMachine);
  }

  // Replies to my doubts.
  for (const r of await api.myDoubtReplies(ctx.userId)) {
    const local = await db.doubts.get(r.id);
    if (local && newer(r, local)) await db.doubts.put({ ...local, reply: r.reply, replied_at: r.replied_at, updated_at: r.updated_at });
  }

  await writePulled("reactions", (await api.reactions(ctx.userId)).map((r) => fromServer("reactions", r, "")));
}

/** Saves pulled rows by the merge rules. Not put in the outbox: they came from the server. Returns how many changed. */
async function writePulled(table: TableName, remote: (BaseRow & Record<string, unknown>)[]): Promise<number> {
  if (remote.length === 0) return 0;
  return db.transaction("rw", db.table(table), db.outbox, async () => {
    const waiting = new Set((await db.outbox.where("table").equals(table).toArray()).map((e) => e.row_id));
    const local = new Map<string, BaseRow>();
    for (const r of (await db.table(table).bulkGet(remote.map((x) => x.id))) as (BaseRow | undefined)[]) if (r) local.set(r.id, r);
    const rows = rowsToWrite(remote, local, waiting);
    await db.table(table).bulkPut(rows);
    return rows.length;
  });
}

/**
 * The account's profile, before anything is sent. When the server already has one, it wins: a profile made on
 * this phone as a guest (or by going through setup again) is dropped and everything logged under it moves to
 * the account's profile. The server allows one profile per account, so sending the second one would block sync.
 * Returns the household, or null for a brand new account.
 */
export async function pullProfile(api: SyncApi, userId: string): Promise<{ householdId: string | null }> {
  const [row] = await api.ownRows("profiles", userId, null);
  if (!row) return { householdId: null };
  const remote = fromServer("profiles", row, "") as unknown as Profile;
  await db.transaction("rw", [db.profiles, db.outbox, ...PERSONAL_TABLES.map((t) => db.table(t))], async () => {
    const others = (await db.profiles.toArray()).filter((p) => p.id !== remote.id).map((p) => p.id);
    if (others.length) {
      await db.profiles.bulkDelete(others);
      await db.outbox.filter((e) => e.table === "profiles" && others.includes(e.row_id)).delete();
    }
    for (const t of PERSONAL_TABLES) await db.table(t).where("profile_id").notEqual(remote.id).modify({ profile_id: remote.id });
  });
  await writePulled("profiles", [remote as never]);
  return { householdId: remote.household_id };
}

const RESTORED = "restored";
/** Whether this account's rows were fetched at least once on this phone. */
export const wasRestored = async () => !!(await db.sync_meta.get(RESTORED));

/**
 * Brings my own rows to this phone: everything the first time, then only what changed. The mark for a table moves
 * only after its rows are saved, so an interrupted restore picks up again where it stopped.
 */
export async function pullOwn(api: SyncApi, userId: string, now = new Date()): Promise<void> {
  const profile = (await db.profiles.toArray()).find((p) => p.user_id === userId);
  if (profile) {
    await Promise.all(
      PERSONAL_TABLES.map(async (table) => {
        const mark = (await db.sync_meta.get(table))?.value ?? null;
        const rows = (await api.ownRows(table, userId, pullSince(mark, now))).map((r) => fromServer(table, r, profile.id));
        await writePulled(table, rows);
        const next = pulledUpTo(mark, rows);
        if (next && next !== mark) await db.sync_meta.put({ key: table, value: next });
      }),
    );
    // One saved load per exercise and one plan per week, also after guest use or two phones.
    const settings = extraRows(await list("exercise_settings"), (r: ExerciseSetting) => r.exercise_id, (r) => Number(r.calibrated));
    for (const id of settings) await softDelete("exercise_settings", id);
    for (const id of extraRows(await list("week_plans"), (r: WeekPlan) => r.week)) await softDelete("week_plans", id);
    // One row per skill quest: picked on two phones, the one with more progress stays.
    for (const id of extraRows(await list("skill_quests"), (r: SkillQuestRow) => r.quest_id, (r) => r.tests_passed)) await softDelete("skill_quests", id);
  }
  await db.sync_meta.put({ key: RESTORED, value: now.toISOString() });
}
