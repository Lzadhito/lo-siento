import { dayIndex } from "./plan";
import { localDate, weekStart } from "./week";

/**
 * FB-023: what the Home calendar marks on a day. Only good news and plans:
 * a day with a finished session is "done", a day with a logged class is "class" (also done, with an icon, FB-026),
 * a planned day from today on is "planned".
 * A day that went by without a session gets no mark at all (CLAUDE.md rule 3).
 */
export type DayMark = "done" | "class" | "planned";

/** YYYY-MM-DD (Jakarta) → mark. `finishedAt` are session finish times; `plannedDays` is this week's plan (0 = Monday); `classDays` are YYYY-MM-DD. */
export function calendarMarks(finishedAt: readonly string[], plannedDays: readonly number[], now: Date | string, classDays: readonly string[] = []): Map<string, DayMark> {
  const marks = new Map<string, DayMark>();
  for (const at of finishedAt) marks.set(localDate(at), "done");
  for (const day of classDays) marks.set(day, "class");
  const monday = new Date(`${weekStart(now)}T00:00:00Z`);
  const today = dayIndex(now);
  for (const d of plannedDays) {
    if (d < today) continue; // a plan looks forward only
    const date = new Date(monday.getTime() + d * 86_400_000).toISOString().slice(0, 10);
    if (!marks.has(date)) marks.set(date, "planned");
  }
  return marks;
}

/** How many sessions were finished on a day (Jakarta), for the line under the calendar. */
export function sessionsOn(finishedAt: readonly string[], date: string): number {
  return finishedAt.filter((at) => localDate(at) === date).length;
}
