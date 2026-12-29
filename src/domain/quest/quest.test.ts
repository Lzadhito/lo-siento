import { describe, expect, test } from "vitest";
import { pathOf, questSteps, rewardSteps, stepOnPath, trueWin, type Done } from "./quest";

const on = (...days: number[]) => days.map((d) => `2026-12-${String(d).padStart(2, "0")}T05:00:00Z`);

describe("steps", () => {
  test("one per workout", () => {
    expect(questSteps([])).toEqual({ steps: 0, doubled: false });
    expect(questSteps(on(1, 3, 5))).toEqual({ steps: 3, doubled: false });
  });
  test("a double step after 5 full days without one, never for the first", () => {
    expect(questSteps(on(1, 6))).toEqual({ steps: 2, doubled: false });
    expect(questSteps(on(1, 7))).toEqual({ steps: 3, doubled: true });
    expect(questSteps(on(1, 7, 8))).toEqual({ steps: 4, doubled: false });
  });
});

describe("path", () => {
  test("stops at 1, 3, 6, 9, 12, then a new path", () => {
    expect([0, 1, 5, 6, 11].map((s) => pathOf(s).next)).toEqual([1, 3, 6, 9, 12]);
    expect(pathOf(12)).toEqual({ done: 1, at: 0, start: 12, next: 1 });
    expect(pathOf(14)).toMatchObject({ done: 1, at: 2 });
  });
  test("each path has its own reward steps", () => {
    expect(rewardSteps(4)).toEqual([3, 6, 12]);
    expect(rewardSteps(12)).toEqual([15, 18, 24]);
    expect([3, 12, 15, 24].map(stepOnPath)).toEqual([3, 12, 3, 12]);
  });
});

describe("one true win", () => {
  const base = { opened: null, weekCount: 1, weekMinutes: 0, total: 4 };
  const w = (minutes: number, kind = "walk"): Done => ({ at: "", walk: { kind, minutes } });
  test("a new level first", () => {
    expect(trueWin({ ...base, history: [w(15), w(20)], opened: { level: 2, minutes: 20 } })).toEqual({ kind: "level", level: 2, minutes: 20 });
  });
  test("longest, only against the same kind and never for the first", () => {
    expect(trueWin({ ...base, history: [w(15), w(20)] })).toEqual({ kind: "longest", move: "walk", minutes: 20 });
    expect(trueWin({ ...base, history: [w(15), w(20, "bike")] })).toEqual({ kind: "total", count: 4 });
  });
  test("a shorter walk shows the week's minutes, not the drop", () => {
    expect(trueWin({ ...base, history: [w(30), w(15)], weekMinutes: 45 })).toEqual({ kind: "minutes", minutes: 45 });
  });
  test("a sport or class shows its own minutes", () => {
    expect(trueWin({ ...base, history: [{ at: "", activity: { name: "Badminton", minutes: 60 } }], weekCount: 2 })).toEqual({ kind: "activity", name: "Badminton", minutes: 60 });
  });
  test("a best load, then the week, then the total", () => {
    expect(trueWin({ ...base, history: [{ at: "", loads: { leg_press: 40 } }, { at: "", loads: { leg_press: 42.5 } }] })).toEqual({ kind: "load", exercise: "leg_press", kg: 42.5 });
    expect(trueWin({ ...base, history: [{ at: "" }], weekCount: 2 })).toEqual({ kind: "week", count: 2 });
    expect(trueWin({ ...base, history: [{ at: "" }] })).toEqual({ kind: "total", count: 4 });
  });
});
