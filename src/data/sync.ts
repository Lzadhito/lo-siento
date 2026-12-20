import { db } from "./db";
import type { FeedItem, FriendEntry, FriendInvite, GymMachine, OutboxEntry, TableName } from "./types";

/**
 * What sync needs from the server. The real one wraps Supabase (supabaseApi.ts); tests pass a fake.
 * Every call can fail when offline; failures leave the outbox untouched so nothing is lost.
 */
export interface SyncApi {
  upsert(table: TableName, rows: Record<string, unknown>[]): Promise<void>;
  machines(): Promise<(Omit<GymMachine, "household_id"> & { household_id?: string })[]>;
  /** F42: friends and requests to me, the safe feed, my open invites, pokes to and from me. */
  friends(): Promise<FriendEntry[]>;
  friendFeed(): Promise<FeedItem[]>;
  friendInvites(): Promise<FriendInvite[]>;
  pokes(userId: string): Promise<Record<string, unknown>[]>;
  myDoubtReplies(userId: string): Promise<{ id: string; reply: string | null; replied_at: string | null; updated_at: string }[]>;
  reactionsTo(userId: string): Promise<Record<string, unknown>[]>;
}

export type SyncContext = { userId: string; householdId: string | null };

const PERSONAL = new Set<TableName>([
  "workout_sessions", "set_logs", "exercise_settings", "swaps", "pain_checks", "doubts",
  "food_logs", "my_foods", "body_metrics", "checkins", "rewards", "week_plans",
]);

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
      if (rows.length) await api.upsert(table, rows);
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
  const friends = await api.friends();
  const feed = await api.friendFeed();
  const invites = await api.friendInvites();
  const active = new Set(friends.filter((f) => f.status === "active").map((f) => f.user_id));
  await db.transaction("rw", [db.friend_list, db.friend_feed, db.friend_invites], async () => {
    await db.friend_list.clear();
    await db.friend_list.bulkPut(friends);
    await db.friend_feed.clear();
    await db.friend_feed.bulkPut(feed.filter((i) => active.has(i.user_id)));
    await db.friend_invites.clear();
    await db.friend_invites.bulkPut(invites);
  });

  // Pokes: mine come back as sent, theirs as received. Not put in the outbox (they came from the server).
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

  // Cheers sent to me.
  const reactions = await api.reactionsTo(ctx.userId);
  if (reactions.length) await db.reactions.bulkPut(reactions as never);
}
