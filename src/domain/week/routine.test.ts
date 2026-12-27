import { describe, expect, test } from "vitest";
import { routineHint } from "./routine";

// 2026-12-28 is a Monday. Noon in Jakarta.
const at = (day: string) => `${day}T05:00:00.000Z`;
const wed = at("2026-12-30");

describe("next good day", () => {
  test("nothing yet: today", () => expect(routineHint([], 2, wed)).toEqual({ kind: "next", inDays: 0 }));
  test("one rest day between workouts", () => {
    expect(routineHint([at("2026-12-30")], 2, wed)).toEqual({ kind: "next", inDays: 2 });
    expect(routineHint([at("2026-12-29")], 2, wed)).toEqual({ kind: "next", inDays: 1 });
    expect(routineHint([at("2026-12-28")], 2, wed)).toEqual({ kind: "next", inDays: 0 });
  });
  test("days are Jakarta days: 23:30 on Tuesday is yesterday", () => {
    expect(routineHint(["2026-12-29T16:30:00.000Z"], 2, "2026-12-29T17:30:00.000Z")).toEqual({ kind: "next", inDays: 1 });
  });
});

describe("own days", () => {
  test("a weekday that comes back in two weeks is offered", () => {
    expect(routineHint([at("2026-12-18"), at("2026-12-22"), at("2026-12-25")], 2, wed)).toEqual({ kind: "days", days: [4] });
  });
  test("two workouts on one day of one week are not a routine", () => {
    expect(routineHint([at("2026-12-25"), at("2026-12-25")], 2, wed).kind).toBe("next");
  });
  test("never more days than the weekly target, strongest first", () => {
    const list = ["2026-12-11", "2026-12-18", "2026-12-25", "2026-12-20", "2026-12-27", "2026-12-17", "2026-12-24"].map(at);
    expect(routineHint(list, 2, wed)).toEqual({ kind: "days", days: [3, 4] });
  });
  test("older than four weeks doesn't count", () => {
    expect(routineHint([at("2026-11-20"), at("2026-11-27")], 2, wed).kind).toBe("next");
  });
  test("not offered once those days are behind this week", () => {
    expect(routineHint([at("2026-12-14"), at("2026-12-21")], 2, wed)).toEqual({ kind: "next", inDays: 0 });
  });
});
