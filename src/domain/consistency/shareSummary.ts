import { WORKOUT_MAX_MINUTES } from "../constants";
import { localDate, weekStart } from "../week/week";
import { weeks } from "./consistency";

/** Days (Asia/Jakarta, YYYY-MM-DD), both included. */
export type DayRange = { from: string; to: string };

const DAY = 86_400_000;
const addDays = (day: string, n: number) => new Date(Date.parse(`${day}T00:00:00Z`) + n * DAY).toISOString().slice(0, 10);
const inRange = (day: string, r: DayRange) => day >= r.from && day <= r.to;

/** From the first workout to today. */
export const allTime = (counted: readonly string[], now: Date | string): DayRange => {
  const today = localDate(now);
  return { from: counted.map((t) => localDate(t)).reduce((a, b) => (b < a ? b : a), today), to: today };
};

export const thisMonth = (now: Date | string): DayRange => {
  const today = localDate(now);
  return { from: `${today.slice(0, 8)}01`, to: today };
};

/** Two picked days in either order, never past today. */
export const pickedRange = (a: string, b: string, now: Date | string): DayRange => {
  const today = localDate(now);
  const [from, to] = [a, b].map((d) => (d > today ? today : d)).sort() as [string, string];
  return { from, to };
};

/** Minutes of a gym session. One left open too long ends at its last set instead. */
export function sessionMinutes(startedAt: string, finishedAt: string, lastSetAt: string | null): number {
  const until = (end: string) => Math.max(0, Math.round((Date.parse(end) - Date.parse(startedAt)) / 60_000));
  const all = until(finishedAt);
  if (all <= WORKOUT_MAX_MINUTES || lastSetAt === null) return Math.min(all, WORKOUT_MAX_MINUTES);
  return Math.min(until(lastSetAt), WORKOUT_MAX_MINUTES);
}

export type ShareSummary = {
  workouts: number;
  /** Most complete weeks in a row. */
  bestRun: number;
  minutes: number;
  kg: number;
  /** Days with a workout. */
  days: Set<string>;
};

/** FB-067: the numbers on the shared picture, for a range of days. */
export function shareSummary(
  o: { counted: string[]; target: number; minutes: readonly { day: string; min: number }[]; kg: readonly { day: string; kg: number }[] },
  range: DayRange,
  now: Date | string,
): ShareSummary {
  const days = o.counted.map((t) => localDate(t)).filter((d) => inRange(d, range));
  let run = 0;
  let bestRun = 0;
  for (const w of weeks(o.counted, o.target, now)) {
    // A week belongs to the range that has its Thursday, so 7 picked days are never two weeks. This week is in once today is.
    const mine = inRange(addDays(w.week, 3), range) || (w.week === weekStart(now) && range.to === localDate(now));
    run = mine && w.complete ? run + 1 : 0;
    bestRun = Math.max(bestRun, run);
  }
  const total = (rows: readonly { day: string; n: number }[]) => rows.filter((r) => inRange(r.day, range)).reduce((sum, r) => sum + r.n, 0);
  return {
    workouts: days.length,
    bestRun,
    minutes: total(o.minutes.map((m) => ({ day: m.day, n: m.min }))),
    kg: Math.round(total(o.kg.map((k) => ({ day: k.day, n: k.kg })))),
    days: new Set(days),
  };
}

/**
 * Squares for the consistency picture, `true` for a workout. Whole weeks, starting no earlier than the first workout.
 * - `month`: up to 5 weeks, one row per week, Monday first
 * - `days`: up to 26 weeks, one column per week, Monday on top
 * - `weeks`: longer, one square per week, left to right
 */
export type Squares = { kind: "month" | "days" | "weeks"; cols: number; rows: number; on: boolean[] };

const MONTH_WEEKS = 5;
const DAY_WEEKS = 26;

export function squares(days: ReadonlySet<string>, range: DayRange): Squares {
  const first = [...days].sort()[0] ?? range.from;
  const start = weekStart(`${first > range.from ? first : range.from}T05:00:00Z`);
  const count = Math.max(1, Math.floor((Date.parse(range.to) - Date.parse(start)) / (7 * DAY)) + 1);
  const at = (week: number, day: number) => days.has(addDays(start, week * 7 + day));
  if (count <= MONTH_WEEKS) return { kind: "month", cols: 7, rows: count, on: Array.from({ length: count * 7 }, (_, i) => at(Math.floor(i / 7), i % 7)) };
  if (count <= DAY_WEEKS) return { kind: "days", cols: count, rows: 7, on: Array.from({ length: count * 7 }, (_, i) => at(i % count, Math.floor(i / count))) };
  const cols = count <= 78 ? 13 : 26;
  const on = Array.from({ length: count }, (_, w) => Array.from({ length: 7 }, (_, d) => at(w, d)).some(Boolean));
  return { kind: "weeks", cols, rows: Math.ceil(count / cols), on };
}
