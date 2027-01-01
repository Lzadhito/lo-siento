import { localDate } from "./week";

/** The days picked for reminders (FB-007, FB-100). Days are 0 = Monday ... 6 = Sunday (Asia/Jakarta). */
export const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;
export const DAY_NAMES_LONG = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"] as const;

/** Day of the week in Jakarta, 0 = Monday. */
export function dayIndex(date: Date | string): number {
  return (new Date(`${localDate(date)}T00:00:00Z`).getUTCDay() + 6) % 7;
}

/** Adds or removes a day; the result is sorted and has no repeats or out-of-range days. */
export function toggleDay(days: readonly number[], day: number): number[] {
  const set = new Set(days.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6));
  if (set.has(day)) set.delete(day);
  else if (Number.isInteger(day) && day >= 0 && day <= 6) set.add(day);
  return [...set].sort((a, b) => a - b);
}
