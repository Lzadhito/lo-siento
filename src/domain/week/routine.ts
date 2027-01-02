import { localDate } from "./week";

const DAY_MS = 24 * 60 * 60 * 1000;
const dayNumber = (date: Date | string) => Date.parse(`${localDate(date)}T00:00:00Z`) / DAY_MS;

/**
 * FB-058: the next good day for a workout, 0 = today: a rest day between workouts (RULES.md "No fixed days").
 * `workouts` are the times of everything that counts. Looks forward only.
 */
export function nextGoodDay(workouts: readonly string[], now: Date | string): number {
  const today = dayNumber(now);
  const past = workouts.map(dayNumber).filter((d) => d <= today);
  return past.length === 0 ? 0 : Math.max(0, 2 - (today - Math.max(...past)));
}
