import { findExercise } from "../../content";
import { sessionMinutes, squares } from "../../domain/consistency/shareSummary";
import { localDate, weekStart } from "../../domain/week/week";
import { findFocus } from "../../content";
import { countedSessionRows, countedWorkouts, type Training } from "../session/history";
import { isTimed } from "../session/plan";
import * as copy from "./copy";
import type { ShareCard } from "./shareCard";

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

/** FB-096: the story picture for one finished gym session: which day it was, and this week around it. Null if it isn't there. */
export function sessionCard(t: Training, sessionId: string, target: number): ShareCard | null {
  const s = countedSessionRows(t).find((x) => x.id === sessionId);
  if (!s) return null;
  const day = localDate(s.finished_at!);
  const monday = weekStart(s.finished_at!);
  const counted = countedWorkouts(t).filter((at) => at <= s.finished_at!);
  const week = squares(new Set(counted.map((at) => localDate(at)).filter((d) => d >= monday)), { from: monday, to: day });
  const one = { ...t, sessions: [s], classes: [], walks: [] };
  const minutes = minutesByDay(one)[0]!.min;
  const exercises = new Set(t.sets.filter((x) => x.session_id === s.id).map((x) => x.exercise_id)).size;
  const kg = Math.round(kgByDay(one).reduce((sum, x) => sum + x.kg, 0));
  const name = copy.sessionName({ template: s.template, focus: findFocus(s.focus)?.name ?? null });
  return {
    when: `${name} · ${fullDay(day)}`,
    big: `#${counted.length}`,
    bigLabel: copy.storyDone,
    squares: week,
    squareNote: copy.weekProgress(counted.filter((at) => localDate(at) >= monday).length, target),
    stats: [
      ...(minutes > 0 ? [{ value: hoursText(minutes), label: copy.shareMoving }] : []),
      { value: String(exercises), label: copy.storyExercises(exercises) },
      ...(kg > 0 ? [{ value: kg.toLocaleString("en-GB"), label: copy.shareLifted }] : []),
    ],
  };
}
