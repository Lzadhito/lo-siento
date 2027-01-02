import { MAP_WEEKS } from "../constants";
import { localDate, weekStart } from "../week/week";

export type WeekCount = { week: string; count: number; complete: boolean };

const DAY = 86_400_000;
const addWeeks = (monday: string, n: number) => new Date(new Date(`${monday}T00:00:00Z`).getTime() + n * 7 * DAY).toISOString().slice(0, 10);

/**
 * Weeks from the first counted session's week to this week, oldest first.
 * `counted` are finish times of sessions that count (RULES.md "Complete week").
 */
export function weeks(counted: string[], target: number, now: Date | string): WeekCount[] {
  if (counted.length === 0) return [{ week: weekStart(now), count: 0, complete: false }];
  const byWeek = new Map<string, number>();
  for (const t of counted) byWeek.set(weekStart(t), (byWeek.get(weekStart(t)) ?? 0) + 1);
  const first = [...byWeek.keys()].sort()[0]!;
  const last = weekStart(now);
  const out: WeekCount[] = [];
  for (let w = first; w <= last; w = addWeeks(w, 1)) {
    const count = byWeek.get(w) ?? 0;
    out.push({ week: w, count, complete: count >= target });
  }
  return out;
}

/** The last MAP_WEEKS weeks ending this week, filling weeks before any history as empty. */
export function mapWeeks(all: WeekCount[], now: Date | string): WeekCount[] {
  const last = weekStart(now);
  const byWeek = new Map(all.map((w) => [w.week, w]));
  return Array.from({ length: MAP_WEEKS }, (_, i) => {
    const week = addWeeks(last, i - MAP_WEEKS + 1);
    return byWeek.get(week) ?? { week, count: 0, complete: false };
  });
}

/** Complete weeks in a row, ending at the latest finished week. This week only adds once complete; it never breaks the run. */
export function weekStreak(all: WeekCount[]): number {
  const list = [...all];
  const current = list.pop();
  let n = current?.complete ? 1 : 0;
  for (let i = list.length - 1; i >= 0 && list[i]!.complete; i--) n++;
  return n;
}

/**
 * FB-096: days trained in a row of weeks. This week's days count as they happen; earlier weeks count while each reached
 * the weekly goal. Rest days never break it. After a week below the goal it starts again. Two workouts on a day are one.
 */
export function dayStreak(counted: readonly string[], target: number, now: Date | string): number {
  const days = new Map<string, Set<string>>();
  for (const t of counted) {
    const week = weekStart(t);
    days.set(week, (days.get(week) ?? new Set()).add(localDate(t)));
  }
  let week = weekStart(now);
  let n = days.get(week)?.size ?? 0;
  for (week = addWeeks(week, -1); (days.get(week)?.size ?? 0) >= Math.max(1, target); week = addWeeks(week, -1)) n += days.get(week)!.size;
  return n;
}

export const completeWeeks = (all: WeekCount[]) => all.filter((w) => w.complete).length;

/** Last week ended below the target, and there was history before it. PRD F20: offer the short version. */
export function lastWeekBelowTarget(all: WeekCount[]): boolean {
  if (all.length < 2) return false;
  return !all[all.length - 2]!.complete;
}

export type Milestone = { type: "weeks" | "sessions" | "steps"; value: number };
export const reached = (m: Milestone, progress: { completeWeeks: number; sessions: number; steps: number }) =>
  (m.type === "weeks" ? progress.completeWeeks : m.type === "steps" ? progress.steps : progress.sessions) >= m.value;

const FOOD_WORDS = /\b(makan|food|eat|dinner|lunch|cake|kue|ice cream|es krim|pizza|dessert|martabak|boba|burger|ramen|sushi|steak|coklat|chocolate|donut|bakso|seblak|mie|buffet)\b/i;
/** PRD_DETAIL F22: a food reward gets one gentle line and is still accepted. */
export const isFoodReward = (text: string) => FOOD_WORDS.test(text);

/**
 * FB-004: one "steady beats hard" line per Jakarta day, so it doesn't flicker on re-render
 * but changes from day to day. `place` shifts the pick so two screens on the same day differ.
 */
export function lineOfTheDay<T>(lines: readonly T[], date: Date | string, place = 0): T {
  if (lines.length === 0) throw new Error("no lines");
  const day = Math.floor(new Date(`${localDate(date)}T00:00:00Z`).getTime() / DAY);
  return lines[(((day + place) % lines.length) + lines.length) % lines.length]!;
}
