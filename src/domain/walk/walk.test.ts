import { describe, expect, test } from "vitest";
import type { Effort } from "../classes/classes";
import { countedWalks, phaseAt, phasesOf, timedMinutes, topLevelDone, walkLevel, type Walk } from "./walk";

const walk = (day: string, duration_min = 15, effort: Effort = "solid", hour = "05"): Walk => ({ done_on: day, done_at: `${day}T${hour}:00:00Z`, duration_min, effort });
const days = (n: number, min: number, from = 1) => Array.from({ length: n }, (_, i) => walk(`2026-12-${String(from + i).padStart(2, "0")}`, min));

describe("what counts", () => {
  test("15 minutes in a day, once a day", () => {
    expect(countedWalks([walk("2026-12-01", 14)])).toHaveLength(0);
    expect(countedWalks([walk("2026-12-01", 15)])).toHaveLength(1);
    expect(countedWalks([walk("2026-12-01", 30), walk("2026-12-01", 30, "easy", "09")])).toHaveLength(1);
  });
  test("two short walks add up, at the second one", () => {
    const [a, b] = [walk("2026-12-01", 10), walk("2026-12-01", 10, "easy", "09")];
    expect(countedWalks([b, a])).toEqual([b]);
    expect(countedWalks([walk("2026-12-01", 10), walk("2026-12-02", 10)])).toHaveLength(0);
  });
  test("nothing on a day that already has a workout", () => {
    expect(countedWalks([walk("2026-12-01", 30)], new Set(["2026-12-01"]))).toHaveLength(0);
  });
});

describe("levels", () => {
  test("start at 15 minutes; three good walks open the next", () => {
    expect(walkLevel([], "2026-12-01T05:00:00Z")).toEqual({ level: 1, good: 0, minutes: 15 });
    expect(walkLevel(days(2, 15), "2026-12-03T05:00:00Z")).toEqual({ level: 1, good: 2, minutes: 15 });
    expect(walkLevel(days(3, 15), "2026-12-04T05:00:00Z")).toEqual({ level: 2, good: 0, minutes: 20 });
  });
  test("a walk shorter than the level doesn't move it", () => {
    expect(walkLevel(days(8, 15), "2026-12-09T05:00:00Z")).toEqual({ level: 2, good: 0, minutes: 20 });
  });
  test("a hard walk makes the next one easier and keeps the level", () => {
    const w = [...days(6, 20), walk("2026-12-07", 25, "hard")];
    expect(walkLevel(w, "2026-12-08T05:00:00Z")).toEqual({ level: 3, good: 0, minutes: 20 });
    expect(walkLevel([walk("2026-12-01", 15, "hard")], "2026-12-02T05:00:00Z").minutes).toBe(15);
  });
  test("so does more than 2 weeks off", () => {
    expect(walkLevel(days(3, 15), "2026-12-17T05:00:00Z").minutes).toBe(20);
    expect(walkLevel(days(3, 15), "2026-12-18T05:00:00Z")).toEqual({ level: 2, good: 0, minutes: 15 });
  });
  test("level 4 is the last, done after three good walks", () => {
    expect(topLevelDone(walkLevel(days(11, 30), "2026-12-12T05:00:00Z"))).toBe(false);
    const l = walkLevel(days(14, 30), "2026-12-15T05:00:00Z");
    expect(l).toEqual({ level: 4, good: 3, minutes: 30 });
    expect(topLevelDone(l)).toBe(true);
  });
});

describe("timer", () => {
  test("5 easy at each end", () => {
    expect(phasesOf(15).map((p) => p.minutes)).toEqual([5, 5, 5]);
    expect(phasesOf(30).map((p) => p.minutes)).toEqual([5, 20, 5]);
  });
  test("the running phase and what's left", () => {
    expect(phaseAt(15, 0)).toMatchObject({ index: 0, left: 300 });
    expect(phaseAt(15, 300)).toMatchObject({ index: 1, phase: { kind: "brisk" }, left: 300 });
    expect(phaseAt(15, 899)).toMatchObject({ index: 2, left: 1 });
    expect(phaseAt(15, 900)).toBeNull();
  });
  test("a forgotten timer saves its plan", () => {
    expect(timedMinutes("2026-12-01T05:00:00Z", 15, "2026-12-01T05:22:30Z")).toBe(22);
    expect(timedMinutes("2026-12-01T05:00:00Z", 15, "2026-12-01T11:00:00Z")).toBe(15);
  });
});
