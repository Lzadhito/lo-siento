import { db, TABLE_NAMES } from "./db";
import type { Profile, TableName } from "./types";

/** FB-005: a copy of your own data, kept by you. Format version, so a future restore can read old files. */
export const EXPORT_FORMAT = 1;

export type DataExport = {
  app: "side-quest";
  format: number;
  exported_at: string;
  profile_id: string;
  tables: Partial<Record<TableName, Record<string, unknown>[]>>;
};

/** Tables that are not one person's: the household and its machines. Reactions are kept only when they involve you. */
const SHARED = new Set<TableName>(["households", "gym_machines"]);

/**
 * Pure: picks this person's live rows. Never includes the friend caches or the outbox (they are not in
 * TABLE_NAMES), and never another profile's rows, even if they are on this phone.
 */
export function buildExport(
  rows: Partial<Record<TableName, Record<string, unknown>[]>>,
  profile: Pick<Profile, "id" | "user_id">,
  now: string,
): DataExport {
  const tables: DataExport["tables"] = {};
  const me = (r: Record<string, unknown>, t: TableName) => {
    if (t === "profiles") return r.id === profile.id;
    if (SHARED.has(t)) return true;
    if (t === "reactions" || t === "pokes") return profile.user_id !== null && (r.from_user === profile.user_id || r.to_user === profile.user_id);
    return r.profile_id === profile.id;
  };
  for (const t of TABLE_NAMES) {
    const live = (rows[t] ?? []).filter((r) => !r.deleted_at && me(r, t));
    if (live.length > 0) tables[t] = live;
  }
  return { app: "side-quest", format: EXPORT_FORMAT, exported_at: now, profile_id: profile.id, tables };
}

export async function readExport(profile: Pick<Profile, "id" | "user_id">, now = new Date().toISOString()): Promise<DataExport> {
  const rows: Partial<Record<TableName, Record<string, unknown>[]>> = {};
  for (const t of TABLE_NAMES) rows[t] = (await db.table(t).toArray()) as Record<string, unknown>[];
  return buildExport(rows, profile, now);
}

export const exportFileName = (now: string) => `side-quest-${now.slice(0, 10)}.json`;
