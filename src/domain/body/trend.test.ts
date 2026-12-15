import { expect, test } from "vitest";
import { change, weeklyAverages } from "./trend";

const m = (date: string, weight_kg: number | null, waist_cm: number | null = null) => ({ date, weight_kg, waist_cm });

test("groups Monday-Sunday and averages, ignoring empty values", () => {
  const weeks = weeklyAverages([m("2026-12-14", 76), m("2026-12-20", 75, 90), m("2026-12-21", 75.5), m("2026-12-13", 77)]);
  expect(weeks).toEqual([
    { week: "2026-12-07", weight_kg: 77, waist_cm: null, entries: 1 },
    { week: "2026-12-14", weight_kg: 75.5, waist_cm: 90, entries: 2 },
    { week: "2026-12-21", weight_kg: 75.5, waist_cm: null, entries: 1 },
  ]);
});

test("change from the last week with a value", () => {
  const weeks = weeklyAverages([m("2026-12-07", 76, 92), m("2026-12-14", 75.5), m("2026-12-21", null, 91)]);
  expect(change(weeks, 1, "weight_kg")).toBe(-0.5);
  expect(change(weeks, 2, "waist_cm")).toBe(-1);
  expect(change(weeks, 0, "weight_kg")).toBeNull();
  expect(change(weeks, 2, "weight_kg")).toBeNull();
});
