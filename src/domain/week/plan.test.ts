import { describe, expect, test } from "vitest";
import { dayIndex, plannedToday, toggleDay, upcomingDays } from "./plan";

// 2026-12-14 is a Monday.
describe("week plan (FB-006)", () => {
  test("Monday is 0, Sunday is 6, in Jakarta time", () => {
    expect(dayIndex("2026-12-14T05:00:00Z")).toBe(0);
    expect(dayIndex("2026-12-20T05:00:00Z")).toBe(6);
    // 18:00 UTC Sunday is already Monday in Jakarta.
    expect(dayIndex("2026-12-20T18:00:00Z")).toBe(0);
  });
  test("toggle adds, removes, sorts, ignores bad days", () => {
    expect(toggleDay([3], 1)).toEqual([1, 3]);
    expect(toggleDay([1, 3], 1)).toEqual([3]);
    expect(toggleDay([1], 9)).toEqual([1]);
    expect(toggleDay([1, 1, 8], 2)).toEqual([1, 2]);
  });
  test("planned today", () => {
    expect(plannedToday([1, 3], "2026-12-15T05:00:00Z")).toBe(true);
    expect(plannedToday([1, 3], "2026-12-16T05:00:00Z")).toBe(false);
  });
  test("upcoming days only look forward", () => {
    expect(upcomingDays([0, 2, 4], "2026-12-16T05:00:00Z")).toEqual([2, 4]);
  });
});
