import { describe, expect, test } from "vitest";
import { allTime, pickedRange, sessionMinutes, shareSummary, squares, thisMonth } from "./shareSummary";

// Monday 14 Dec 2026, noon in Jakarta.
const now = "2026-12-14T05:00:00Z";
const at = (day: string) => `${day}T05:00:00Z`;

describe("ranges", () => {
  test("all time starts at the first workout, this month at the 1st", () => {
    expect(allTime([at("2026-11-02"), at("2026-12-04")], now)).toEqual({ from: "2026-11-02", to: "2026-12-14" });
    expect(allTime([], now)).toEqual({ from: "2026-12-14", to: "2026-12-14" });
    // 18:00 UTC on 31 Dec is already 1 January in Jakarta.
    expect(thisMonth("2026-12-31T18:00:00Z")).toEqual({ from: "2027-01-01", to: "2027-01-01" });
  });
  test("picked days work in either order and stop at today", () => {
    expect(pickedRange("2026-12-10", "2026-11-01", now)).toEqual({ from: "2026-11-01", to: "2026-12-10" });
    expect(pickedRange("2026-12-10", "2027-01-05", now)).toEqual({ from: "2026-12-10", to: "2026-12-14" });
  });
});

test("a session left open ends at its last set", () => {
  expect(sessionMinutes("2026-12-14T03:00:00Z", "2026-12-14T03:50:00Z", null)).toBe(50);
  expect(sessionMinutes("2026-12-14T03:00:00Z", "2026-12-14T13:00:00Z", "2026-12-14T03:45:00Z")).toBe(45);
  expect(sessionMinutes("2026-12-14T03:00:00Z", "2026-12-14T13:00:00Z", null)).toBe(180);
});

describe("shareSummary", () => {
  // Complete weeks of 2: 2 Nov, 9 Nov, (16 Nov has one), 23 Nov, 30 Nov, 7 Dec.
  const counted = ["2026-11-02", "2026-11-04", "2026-11-09", "2026-11-11", "2026-11-17", "2026-11-23", "2026-11-25", "2026-11-30", "2026-12-02", "2026-12-07", "2026-12-09"].map(at);
  const data = { counted, target: 2, minutes: [{ day: "2026-11-02", min: 50 }, { day: "2026-12-07", min: 40 }], kg: [{ day: "2026-11-02", kg: 1000.4 }, { day: "2026-12-07", kg: 2000 }] };

  test("all time", () => {
    expect(shareSummary(data, allTime(counted, now), now)).toMatchObject({ workouts: 11, bestRun: 3, minutes: 90, kg: 3000 });
  });
  test("only the picked days, both ends included", () => {
    expect(shareSummary(data, { from: "2026-12-02", to: "2026-12-07" }, now)).toMatchObject({ workouts: 2, minutes: 40, kg: 2000, days: new Set(["2026-12-02", "2026-12-07"]) });
  });
  test("seven days are one week at most", () => {
    expect(shareSummary(data, { from: "2026-12-04", to: "2026-12-10" }, now).bestRun).toBe(1);
  });
  test("a complete current week counts before its Thursday", () => {
    const early = [...counted, "2026-12-14T01:00:00Z", "2026-12-14T03:00:00Z"];
    expect(shareSummary({ ...data, counted: early }, thisMonth(now), now).bestRun).toBe(3);
  });
  test("nothing in the range", () => {
    expect(shareSummary(data, { from: "2026-10-01", to: "2026-10-31" }, now)).toMatchObject({ workouts: 0, bestRun: 0, minutes: 0, kg: 0 });
  });
});

describe("squares", () => {
  test("up to five weeks look like a calendar", () => {
    const s = squares(new Set(["2026-12-02", "2026-12-14"]), { from: "2026-12-01", to: "2026-12-14" });
    expect(s).toMatchObject({ kind: "month", cols: 7, rows: 3 });
    expect(s.on.flatMap((on, i) => (on ? [i] : []))).toEqual([2, 14]);
  });
  test("then a column per week, from the first workout on", () => {
    const s = squares(new Set(["2026-11-03", "2026-12-14"]), { from: "2026-01-01", to: "2026-12-14" });
    expect(s).toMatchObject({ kind: "days", cols: 7, rows: 7 });
    // Tuesday of the first week, Monday of the last.
    expect(s.on.flatMap((on, i) => (on ? [i] : []))).toEqual([6, 7]);
  });
  test("then a square per week", () => {
    const s = squares(new Set(["2026-01-05", "2026-12-14"]), { from: "2026-01-05", to: "2026-12-14" });
    expect(s).toMatchObject({ kind: "weeks", cols: 13, rows: 4 });
    expect(s.on).toHaveLength(50);
    expect(s.on.filter(Boolean)).toHaveLength(2);
  });
});
