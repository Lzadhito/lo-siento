import { findExercise } from "../../content";
import { sessionMinutes } from "../../domain/consistency/shareSummary";
import { localDate } from "../../domain/week/week";
import { countedSessionRows, type Training } from "../session/history";
import { isTimed } from "../session/plan";

/** Time per workout: gym sessions, classes and walks. */
export const minutesByDay = (t: Training): { day: string; min: number }[] => [
  ...countedSessionRows(t).map((s) => {
    const last = t.sets.filter((x) => x.session_id === s.id).reduce<string | null>((a, x) => (a === null || x.created_at > a ? x.created_at : a), null);
    return { day: localDate(s.finished_at!), min: sessionMinutes(s.started_at, s.finished_at!, last) };
  }),
  ...[...t.classes, ...t.walks].map((c) => ({ day: c.done_on, min: c.duration_min })),
];

/** kg x reps of every set. Carries and holds are logged in seconds, so they have none. */
export const kgByDay = (t: Training): { day: string; kg: number }[] =>
  countedSessionRows(t).flatMap((s) =>
    t.sets
      .filter((x) => {
        const e = findExercise(x.exercise_id);
        return x.session_id === s.id && !(e && isTimed(e));
      })
      .map((x) => ({ day: localDate(s.finished_at!), kg: (x.weight_kg ?? 0) * x.reps })),
  );

/** "45 min", "6.5 h", "14 h". */
export const hoursText = (min: number) => (min < 60 ? `${min} min` : min < 600 ? `${Math.round(min / 6) / 10} h` : `${Math.round(min / 60)} h`);

export const fullDay = (day: string) => new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
