// Restoring a person's own rows from the server (openspec open-signup-login). Pure: Dexie and Supabase live in src/data.

type Synced = { id: string; updated_at: string };

/**
 * Which server rows to write on the phone. The latest `updated_at` wins (ARCHITECTURE.md "Sync"), and a row
 * with a change still waiting to be sent is never touched. Soft-deleted rows come through like any other
 * change, so a delete on one phone reaches the other.
 */
export function rowsToWrite<T extends Synced>(remote: readonly T[], local: ReadonlyMap<string, Synced>, waiting: ReadonlySet<string>): T[] {
  return remote.filter((r) => {
    if (waiting.has(r.id)) return false;
    const mine = local.get(r.id);
    return !mine || r.updated_at > mine.updated_at;
  });
}

/**
 * `updated_at` is set by the phone that made the change, and that phone may have been offline for a while.
 * Asking again for the last week picks up changes another phone sent late.
 */
export const PULL_OVERLAP_DAYS = 7;

/** Where the next pull starts. Null means everything. A clock running ahead never makes us skip rows. */
export function pullSince(pulledUpTo: string | null, now: Date): string | null {
  if (!pulledUpTo) return null;
  const from = Math.min(Date.parse(pulledUpTo), now.getTime());
  return new Date(from - PULL_OVERLAP_DAYS * 24 * 60 * 60 * 1000).toISOString();
}

/** The latest `updated_at` seen so far. */
export function pulledUpTo(previous: string | null, rows: readonly Synced[]): string | null {
  return rows.reduce<string | null>((max, r) => (max === null || r.updated_at > max ? r.updated_at : max), previous);
}

/**
 * Guest use or two phones can leave two live rows where there should be one (a saved load per exercise, a plan
 * per week). Returns the ids to remove: `better` picks the keeper, then the latest change.
 */
export function extraRows<T extends Synced>(rows: readonly T[], keyOf: (r: T) => string, better: (r: T) => number = () => 0): string[] {
  const keep = new Map<string, T>();
  const extra: string[] = [];
  for (const r of rows) {
    const other = keep.get(keyOf(r));
    if (!other) {
      keep.set(keyOf(r), r);
      continue;
    }
    // The id breaks an exact tie, so two phones always keep the same row.
    const rank = better(r) - better(other) || r.updated_at.localeCompare(other.updated_at) || r.id.localeCompare(other.id);
    keep.set(keyOf(r), rank > 0 ? r : other);
    extra.push(rank > 0 ? other.id : r.id);
  }
  return extra;
}
