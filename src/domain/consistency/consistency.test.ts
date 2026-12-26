import { describe, expect, test } from "vitest";
import { completeWeeks, lineOfTheDay, isFoodReward, lastWeekBelowTarget, mapWeeks, reached, weekStreak, weeks } from "./consistency";

// 2026-12-14 is a Monday.
const now = "2026-12-30T05:00:00Z"; // Wednesday of the week of 28 Dec

describe("weeks", () => {
  test("counts per Jakarta week, fills empty weeks, marks complete", () => {
    const w = weeks(["2026-12-14T03:00:00Z", "2026-12-16T03:00:00Z", "2026-12-20T17:30:00Z"], 2, now);
    // 20 Dec 17:30 UTC is Monday 21 Dec 00:30 in Jakarta
    expect(w).toEqual([
      { week: "2026-12-14", count: 2, complete: true },
      { week: "2026-12-21", count: 1, complete: false },
      { week: "2026-12-28", count: 0, complete: false },
    ]);
  });
  test("no history: just this week", () => expect(weeks([], 3, now)).toEqual([{ week: "2026-12-28", count: 0, complete: false }]));
});

describe("weekStreak", () => {
  const w = (complete: boolean[]) => complete.map((c, i) => ({ week: String(i), count: c ? 3 : 1, complete: c }));
  test("this week in progress doesn't break it", () => expect(weekStreak(w([true, true, true, false]))).toBe(3));
  test("this week complete adds one", () => expect(weekStreak(w([false, true, true]))).toBe(2));
  test("a week below target resets", () => expect(weekStreak(w([true, false, true, false]))).toBe(1));
  test("complete weeks", () => expect(completeWeeks(w([true, false, true]))).toBe(2));
});

describe("lastWeekBelowTarget", () => {
  test("yes", () => expect(lastWeekBelowTarget([{ week: "a", count: 3, complete: true }, { week: "b", count: 1, complete: false }, { week: "c", count: 0, complete: false }])).toBe(true));
  test("no history", () => expect(lastWeekBelowTarget([{ week: "c", count: 0, complete: false }])).toBe(false));
});

test("mapWeeks: 12 weeks ending this week", () => {
  const m = mapWeeks([{ week: "2026-12-21", count: 2, complete: true }], now);
  expect(m).toHaveLength(12);
  expect(m.at(-1)!.week).toBe("2026-12-28");
  expect(m.at(-2)).toEqual({ week: "2026-12-21", count: 2, complete: true });
});

test("milestones", () => {
  expect(reached({ type: "weeks", value: 4 }, { completeWeeks: 4, sessions: 9, steps: 0 })).toBe(true);
  expect(reached({ type: "sessions", value: 25 }, { completeWeeks: 8, sessions: 24, steps: 0 })).toBe(false);
});

test("food rewards", () => {
  expect(isFoodReward("Martabak night")).toBe(true);
  expect(isFoodReward("New gym shoes")).toBe(false);
});

describe("lineOfTheDay (FB-004)", () => {
  const lines = ["a", "b", "c"];
  test("same Jakarta day, same line", () =>
    expect(lineOfTheDay(lines, "2026-12-15T01:00:00Z")).toBe(lineOfTheDay(lines, "2026-12-15T16:00:00Z")));
  test("next day, next line", () => {
    const i = lines.indexOf(lineOfTheDay(lines, "2026-12-15T05:00:00Z"));
    expect(lineOfTheDay(lines, "2026-12-16T05:00:00Z")).toBe(lines[(i + 1) % 3]);
  });
  test("Jakarta midnight decides the day (17:00 UTC is the next day there)", () =>
    expect(lineOfTheDay(lines, "2026-12-15T17:30:00Z")).toBe(lineOfTheDay(lines, "2026-12-16T05:00:00Z")));
  test("place shifts the pick", () =>
    expect(lineOfTheDay(lines, "2026-12-15T05:00:00Z", 1)).toBe(lineOfTheDay(lines, "2026-12-16T05:00:00Z")));
  test("empty list throws", () => expect(() => lineOfTheDay([], "2026-12-15")).toThrow());
});
