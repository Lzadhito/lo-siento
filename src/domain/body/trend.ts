import { weekStart } from "../week/week";

export type Metric = { date: string; weight_kg: number | null; waist_cm: number | null };
export type WeekAverage = { week: string; weight_kg: number | null; waist_cm: number | null; entries: number };

const avg = (xs: number[]) => (xs.length ? Math.round((xs.reduce((a, b) => a + b, 0) / xs.length) * 10) / 10 : null);

/** Monday-Sunday averages, oldest first. `date` is a Jakarta calendar day (YYYY-MM-DD). */
export function weeklyAverages(metrics: Metric[]): WeekAverage[] {
  const byWeek = new Map<string, Metric[]>();
  for (const m of metrics) {
    // Noon UTC keeps the calendar day the same in Jakarta.
    const week = weekStart(`${m.date}T05:00:00Z`);
    byWeek.set(week, [...(byWeek.get(week) ?? []), m]);
  }
  return [...byWeek.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([week, ms]) => ({
      week,
      weight_kg: avg(ms.flatMap((m) => (m.weight_kg === null ? [] : [m.weight_kg]))),
      waist_cm: avg(ms.flatMap((m) => (m.waist_cm === null ? [] : [m.waist_cm]))),
      entries: ms.length,
    }));
}

/** Change from the previous week that has a value. Null when there is nothing to compare. */
export function change(weeks: WeekAverage[], index: number, key: "weight_kg" | "waist_cm"): number | null {
  const current = weeks[index]?.[key];
  if (current === null || current === undefined) return null;
  for (let i = index - 1; i >= 0; i--) {
    const prev = weeks[i]![key];
    if (prev !== null) return Math.round((current - prev) * 10) / 10;
  }
  return null;
}

/** A typed body weight, comma or dot, kept to 0.1 kg. Null when it isn't a likely weight. */
export function parseBodyWeight(text: string): number | null {
  const t = text.trim().replace(",", ".");
  if (!/^\d+(\.\d*)?$/.test(t)) return null;
  const kg = Math.round(Number(t) * 10) / 10;
  return kg >= 30 && kg <= 250 ? kg : null;
}

export type WeightDay = { day: string; value: number; weekAverage: number };

/** FB-050: every day with a body weight, oldest first, each with the average of its week. */
export function weightDays(metrics: Metric[]): WeightDay[] {
  const weeks = new Map(weeklyAverages(metrics).map((w) => [w.week, w.weight_kg]));
  return metrics
    .filter((m) => m.weight_kg !== null)
    .map((m) => ({ day: m.date, value: m.weight_kg!, weekAverage: weeks.get(weekStart(`${m.date}T05:00:00Z`))! }))
    .sort((a, b) => a.day.localeCompare(b.day));
}
