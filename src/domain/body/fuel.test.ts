import { describe, expect, test } from "vitest";
import { bmi, fuelCheck } from "./fuel";
import type { Metric } from "./trend";

const m = (date: string, weight_kg: number | null): Metric => ({ date, weight_kg, waist_cm: null });
// 2026-12-14, 21, 28 are Mondays.
const base = { heightCm: 160, profileWeightKg: 60 };

describe("fuel check (FB-009)", () => {
  test("bmi", () => expect(bmi(64, 160)).toBeCloseTo(25, 5));

  test("no entries: uses the profile weight", () => {
    expect(fuelCheck({ ...base, metrics: [] })).toBeNull();
    expect(fuelCheck({ ...base, profileWeightKg: 46, metrics: [] })).toBe("low_weight");
  });

  test("low weight uses the lower of the latest weigh-in and the weekly average", () => {
    // 160 cm: BMI 18.5 is about 47.4 kg.
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 49), m("2026-12-15", 47)] })).toBe("low_weight");
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 45), m("2026-12-15", 49)] })).toBe("low_weight");
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 48), m("2026-12-15", 48)] })).toBeNull();
  });

  test("fast drop: more than 1% a week, two weeks in a row", () => {
    const fast = [m("2026-12-14", 70), m("2026-12-21", 69), m("2026-12-28", 68)];
    expect(fuelCheck({ ...base, metrics: fast })).toBe("fast_drop");
  });

  test("gentle drop, one fast week, or a gain: no pause", () => {
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 70), m("2026-12-21", 69.5), m("2026-12-28", 69)] })).toBeNull();
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 70), m("2026-12-21", 70), m("2026-12-28", 68)] })).toBeNull();
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", 68), m("2026-12-21", 69), m("2026-12-28", 70)] })).toBeNull();
    expect(fuelCheck({ ...base, metrics: [m("2026-12-21", 70), m("2026-12-28", 68)] })).toBeNull();
  });

  test("entries without a weight are ignored", () => {
    expect(fuelCheck({ ...base, metrics: [m("2026-12-14", null)] })).toBeNull();
  });
});
