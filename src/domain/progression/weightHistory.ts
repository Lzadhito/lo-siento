/** One logged set, with the Jakarta day of its workout. Without a weight, kg is null. */
export type HistorySet = { day: string; kg: number | null; reps: number };

/** Everything lifted on one day for one exercise. */
export type HistoryDay = {
  day: string;
  sets: { kg: number | null; reps: number }[];
  /** What the chart shows for this day. */
  value: number;
};

/** kg once any set had a weight; until then reps (or seconds), so a move without weight still has a line. */
export type HistoryMetric = "kg" | "count";
export type WeightHistory = { metric: HistoryMetric; days: HistoryDay[]; first: number; now: number; best: number };

/** FB-050: the heaviest set of each day, oldest first. Sets must come in the order they were done. Null when there are none. */
export function weightHistory(sets: HistorySet[]): WeightHistory | null {
  if (sets.length === 0) return null;
  const metric: HistoryMetric = sets.some((s) => (s.kg ?? 0) > 0) ? "kg" : "count";
  const byDay = new Map<string, HistoryDay["sets"]>();
  for (const { day, kg, reps } of sets) byDay.set(day, [...(byDay.get(day) ?? []), { kg, reps }]);
  const days = [...byDay]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, list]) => ({ day, sets: list, value: Math.max(...list.map((s) => (metric === "kg" ? (s.kg ?? 0) : s.reps))) }));
  return { metric, days, first: days[0]!.value, now: days.at(-1)!.value, best: Math.max(...days.map((d) => d.value)) };
}

const STEPS = [1, 2, 2.5, 5, 10];

/** Round axis values that enclose all values: 2 to 5 of them. A flat line gets one step of room on both sides. */
export function axisTicks(values: number[]): number[] {
  const min = Math.min(...values);
  const max = Math.max(...values);
  const rough = Math.max((max - min) / 3, 1);
  const size = 10 ** Math.floor(Math.log10(rough));
  const step = STEPS.map((s) => s * size).find((s) => s >= rough)!;
  let low = Math.floor(min / step) * step;
  let high = Math.ceil(max / step) * step;
  if (low === high) {
    low = Math.max(0, low - step);
    high += step;
  }
  return Array.from({ length: Math.round((high - low) / step) + 1 }, (_, i) => low + i * step);
}
