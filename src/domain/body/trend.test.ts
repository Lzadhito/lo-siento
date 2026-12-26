import { describe, expect, test } from "vitest";
import { change, weeklyAverages, parseBodyWeight, weightDays } from "./trend";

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

describe("body weight per day (FB-050)", () => {
  test.each([["72.5", 72.5], ["72,5", 72.5], [" 72.46 ", 72.5], ["75.30000000000001", 75.3], ["", null], ["abc", null], ["7.25", null], ["725", null], ["-70", null]])("typed %j", (text, kg) =>
    expect(parseBodyWeight(text)).toBe(kg));

  test("days in order with their week's average; a waist-only day is left out", () => {
    expect(
      weightDays([
        { date: "2026-12-16", weight_kg: 75, waist_cm: null },
        { date: "2026-12-14", weight_kg: 76, waist_cm: 90 },
        { date: "2026-12-15", weight_kg: null, waist_cm: 90 },
        { date: "2026-12-11", weight_kg: 77, waist_cm: null },
      ]),
    ).toEqual([
      { day: "2026-12-11", value: 77, weekAverage: 77 },
      { day: "2026-12-14", value: 76, weekAverage: 75.5 },
      { day: "2026-12-16", value: 75, weekAverage: 75.5 },
    ]);
  });
});
