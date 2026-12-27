import { ROUTINE_LOOKBACK_DAYS, ROUTINE_MIN_WEEKS } from "../constants";
import { dayIndex } from "./plan";
import { localDate, weekStart } from "./week";

const DAY_MS = 24 * 60 * 60 * 1000;
const dayNumber = (date: Date | string) => Date.parse(`${localDate(date)}T00:00:00Z`) / DAY_MS;

/** `days`: weekdays the person already tends to train on. `next`: the next good day, 0 = today. */
export type RoutineHint = { kind: "days"; days: number[] } | { kind: "next"; inDays: number };

/**
 * FB-058: help for a week without planned days (RULES.md "No fixed days"). First a rest day between workouts;
 * once some weekdays come back in several weeks, those are offered as the person's own days.
 * `workouts` are the times of everything that counts. Looks forward only.
 */
export function routineHint(workouts: readonly string[], target: number, now: Date | string): RoutineHint {
  const today = dayNumber(now);
  const past = workouts.filter((at) => dayNumber(at) <= today);

  const weeksByDay = new Map<number, Set<string>>();
  for (const at of past) {
    if (today - dayNumber(at) >= ROUTINE_LOOKBACK_DAYS) continue;
    const day = dayIndex(at);
    weeksByDay.set(day, (weeksByDay.get(day) ?? new Set()).add(weekStart(at)));
  }
  const days = [...weeksByDay]
    .filter(([, weeks]) => weeks.size >= ROUTINE_MIN_WEEKS)
    .sort((a, b) => b[1].size - a[1].size || a[0] - b[0])
    .slice(0, target)
    .map(([day]) => day)
    .sort((a, b) => a - b);
  // Only worth offering while one of them is still ahead this week.
  if (days.some((d) => d >= dayIndex(now))) return { kind: "days", days };

  if (past.length === 0) return { kind: "next", inDays: 0 };
  const since = today - Math.max(...past.map(dayNumber));
  return { kind: "next", inDays: Math.max(0, 2 - since) };
}
