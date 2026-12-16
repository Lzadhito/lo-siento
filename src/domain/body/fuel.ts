import { FUEL_FAST_DROP_SHARE, FUEL_FAST_DROP_WEEKS, FUEL_LOW_BMI } from "../constants";
import { weeklyAverages, type Metric } from "./trend";

/**
 * FB-009 fuel check (RULES.md "Fuel check", needs Dito's safety sign-off).
 * Returns why the calorie deficit should pause today, or null. It only ever makes the plan gentler:
 * it never lowers food, never changes training load (body weight never changes load, RULES.md), and
 * the reason is never shown as a label or number to the person (no "underweight", rule 3).
 */
export type FuelReason = "low_weight" | "fast_drop";

export function bmi(weightKg: number, heightCm: number): number {
  const m = heightCm / 100;
  return weightKg / (m * m);
}

export function fuelCheck(input: { heightCm: number; profileWeightKg: number; metrics: Metric[] }): FuelReason | null {
  const weighed = input.metrics.filter((m) => m.weight_kg !== null).sort((a, b) => a.date.localeCompare(b.date));
  const latestEntry = weighed.at(-1)?.weight_kg ?? input.profileWeightKg;
  const weeks = weeklyAverages(weighed).flatMap((w) => (w.weight_kg === null ? [] : [w.weight_kg]));
  // Cautious: use the lower of today's latest weigh-in and the latest weekly average.
  const lowest = Math.min(latestEntry, weeks.at(-1) ?? latestEntry);
  if (bmi(lowest, input.heightCm) < FUEL_LOW_BMI) return "low_weight";

  const recent = weeks.slice(-(FUEL_FAST_DROP_WEEKS + 1));
  if (recent.length === FUEL_FAST_DROP_WEEKS + 1) {
    const fast = recent.slice(1).every((w, i) => recent[i]! - w > recent[i]! * FUEL_FAST_DROP_SHARE);
    if (fast) return "fast_drop";
  }
  return null;
}
