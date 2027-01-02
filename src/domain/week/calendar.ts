import { localDate } from "./week";

/**
 * FB-023: what the Home calendar marks on a day. Only good news:
 * a day with a finished session is "done", a day with a logged class is "class" (also done, with an icon, FB-026).
 * A day that went by without a session gets no mark at all (CLAUDE.md rule 3), and no day is set in advance (FB-100).
 */
export type DayMark = "done" | "class";

/** YYYY-MM-DD (Jakarta) → mark. `finishedAt` are session finish times; `classDays` are YYYY-MM-DD. */
export function calendarMarks(finishedAt: readonly string[], classDays: readonly string[] = []): Map<string, DayMark> {
  const marks = new Map<string, DayMark>();
  for (const at of finishedAt) marks.set(localDate(at), "done");
  for (const day of classDays) marks.set(day, "class");
  return marks;
}

/** How many sessions were finished on a day (Jakarta), for the line under the calendar. */
export function sessionsOn(finishedAt: readonly string[], date: string): number {
  return finishedAt.filter((at) => localDate(at) === date).length;
}
