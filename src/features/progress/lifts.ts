import { findExercise } from "../../content";
import { weightHistory, type HistoryDay, type HistoryMetric, type WeightHistory } from "../../domain/progression/weightHistory";
import { localDate } from "../../domain/week/week";
import { finishedSessions, setsInSession, type Training } from "../session/history";
import { isTimed } from "../session/plan";

export type Lift = { id: string; name: string; timed: boolean; history: WeightHistory };

type Row = { id: string; day: string; kg: number | null; reps: number };

/** One entry per exercise, the last one done first. Rows of a day must come in the order they were done. */
export function liftsFrom(rows: Row[]): Lift[] {
  return [...new Set(rows.map((r) => r.id))]
    .map((id) => {
      const e = findExercise(id);
      return { id, name: e?.name ?? id, timed: !!e && isTimed(e), history: weightHistory(rows.filter((r) => r.id === id))! };
    })
    .sort((a, b) => b.history.days.at(-1)!.day.localeCompare(a.history.days.at(-1)!.day) || a.name.localeCompare(b.name));
}

/** FB-050: every exercise with logged sets in a finished session. */
export const lifts = (t: Training): Lift[] =>
  liftsFrom(finishedSessions(t).flatMap((s) => setsInSession(t, s.id).map((x) => ({ id: x.exercise_id, day: localDate(s.finished_at!), kg: x.weight_kg, reps: x.reps }))));

/** The one with the most to show: most days, then the most recent. */
export const fullestLift = (all: Lift[]): Lift | undefined => all.reduce<Lift | undefined>((best, l) => (!best || l.history.days.length > best.history.days.length ? l : best), undefined);

export const unitOf = (metric: HistoryMetric, timed: boolean) => (metric === "kg" ? "kg" : timed ? "sec" : "reps");

/** "20 kg × 12, 12 · 22.5 kg × 10". The spaces inside a weight don't break, so a line never ends on "×". */
export function setsText(day: Pick<HistoryDay, "sets">, timed: boolean): string {
  const groups: { kg: number | null; reps: number[] }[] = [];
  for (const s of day.sets) {
    const g = groups.at(-1);
    if (g?.kg === s.kg) g.reps.push(s.reps);
    else groups.push({ kg: s.kg, reps: [s.reps] });
  }
  return groups.map((g) => `${g.kg ? `${g.kg}\u00a0kg` : "Body"}\u00a0×\u00a0${g.reps.join(", ")}`).join(" · ") + (timed ? " sec" : "");
}

/** "9 Dec", with the year once it isn't this one. */
export function dayLabel(day: string, today: string = localDate(new Date())): string {
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC", ...(day.slice(0, 4) === today.slice(0, 4) ? {} : { year: "numeric" }) });
}
