/**
 * F42 pokes: one per friend per day, counted in Asia/Jakarta days (the app's home time zone,
 * the same one reminders use). Pure, so the midnight edge is easy to test.
 */
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;

/** "YYYY-MM-DD" of the Jakarta day that `at` falls in. */
export function jakartaDay(at: Date | string): string {
  const t = typeof at === "string" ? Date.parse(at) : at.getTime();
  return new Date(t + JAKARTA_OFFSET_MS).toISOString().slice(0, 10);
}

export type PokeRow = { from_user: string; to_user: string; day: string; deleted_at?: string | null };

/** True when `me` hasn't poked `friend` yet today. */
export function canPoke(pokes: readonly PokeRow[], me: string, friend: string, now: Date): boolean {
  const today = jakartaDay(now);
  return !pokes.some((p) => !p.deleted_at && p.from_user === me && p.to_user === friend && p.day === today);
}

/** Rotates through the lines by friend and day, so the same friend doesn't get the same line every time. */
export function pickLine(friend: string, day: string, count: number): number {
  let h = 0;
  for (const c of friend + day) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return count > 0 ? h % count : 0;
}
