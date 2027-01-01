import { BREAK_DAYS, SETS_FIRST_WEEK, SETS_LATER_WEEKS } from "../constants";

// Asia/Jakarta is UTC+7 all year (no daylight saving), so a fixed offset is exact.
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** Monday (Jakarta) of the week containing `date`, as YYYY-MM-DD. RULES.md: week = Monday-Sunday. */
export function weekStart(date: Date | string): string {
  const local = new Date(new Date(date).getTime() + JAKARTA_OFFSET_MS);
  const sinceMonday = (local.getUTCDay() + 6) % 7;
  local.setUTCDate(local.getUTCDate() - sinceMonday);
  return local.toISOString().slice(0, 10);
}

/** FB-100: how many different days of this week (Jakarta) have a workout. Two on one day are one day. */
export function daysThisWeek(workouts: readonly string[], now: Date | string): number {
  const week = weekStart(now);
  return new Set(workouts.filter((at) => weekStart(at) === week).map((at) => localDate(at))).size;
}

/** Whole days between two instants. */
export function daysBetween(from: Date | string, to: Date | string): number {
  return Math.floor((new Date(to).getTime() - new Date(from).getTime()) / DAY_MS);
}

/**
 * Sets per load exercise: 2 in the person's first week of training, 3 after (RULES.md).
 * `firstFinishedAt` is the first finished session, or null when there is none yet.
 */
export function baseSets(firstFinishedAt: string | null, now: Date | string, fullSetsFromStart = false, lastFinishedAt: string | null = null): number {
  if (lastFinishedAt !== null && daysBetween(lastFinishedAt, now) > BREAK_DAYS) return SETS_FIRST_WEEK; // Back from more than 2 weeks off.
  if (fullSetsFromStart) return SETS_LATER_WEEKS; // FB-003: "Going strong" skips the 2-set first week.
  if (firstFinishedAt === null) return SETS_FIRST_WEEK;
  return weekStart(now) === weekStart(firstFinishedAt) ? SETS_FIRST_WEEK : SETS_LATER_WEEKS;
}

/** Jakarta calendar day of an instant, as YYYY-MM-DD. */
export function localDate(date: Date | string): string {
  return new Date(new Date(date).getTime() + JAKARTA_OFFSET_MS).toISOString().slice(0, 10);
}
