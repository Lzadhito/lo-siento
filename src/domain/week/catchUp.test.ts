import { describe, expect, test } from "vitest";
import { catchUp, type Area, type Workout } from "./catchUp";

// Monday is 14 Dec 2026. Every time is noon in Jakarta.
const day = (d: number) => `2026-12-${String(d).padStart(2, "0")}T05:00:00Z`;
const gym = (d: number, areas: Area[] = ["upper", "legs"]): Workout => ({ at: day(d), kind: "gym", areas });
const cls = (d: number, areas: Area[]): Workout => ({ at: day(d), kind: "class", areas });
const run = (target: number, now: number, ...workouts: Workout[]) => {
  const all = [gym(8), ...workouts]; // some history from the week before
  return catchUp({ target, now: day(now), workouts: all, counted: all.map((w) => w.at) });
};

describe("a week with fewer days than workouts left (FB-039)", () => {
  test("4 a week, last on Tuesday, now Saturday: upper today, legs on Sunday, both with extra sets", () => {
    expect(run(4, 19, gym(15))).toEqual({ pick: "upper", days: 2, extra: ["upper"] });
    expect(run(4, 20, gym(15), gym(19, ["upper"]))).toEqual({ pick: "legs", days: 1, extra: ["legs"] });
  });
  test("a week that still fits changes nothing", () => {
    expect(run(4, 18, gym(15))).toBeNull(); // Fri, Sat, Sun hold the other 3
    expect(run(3, 19, gym(15))).toBeNull();
    expect(run(2, 20, gym(15), gym(17))).toBeNull();
  });
  test("only Sunday left after a rest day: full body, extra for both halves", () => {
    expect(run(4, 20, gym(15))).toEqual({ pick: null, days: 1, extra: ["upper", "legs"] });
  });
  test("the halves alternate, starting from the one trained longest ago", () => {
    expect(run(4, 19, gym(15, ["upper"]))!.pick).toBe("legs");
    expect(run(4, 18)).toEqual({ pick: "upper", days: 3, extra: ["upper"] });
    expect(run(4, 19, gym(18, ["upper"]))!.pick).toBe("legs");
    expect(run(4, 20, gym(18, ["upper"]), gym(19, ["legs"]))!.pick).toBe("upper");
  });
  test("never the half worked yesterday, and nothing when both were", () => {
    expect(run(5, 19, gym(18, ["legs"]))!.pick).toBe("upper");
    expect(run(5, 19, gym(18))).toBeNull();
  });
  test("a class counts, and rests what it worked for 2 days unless a gym session followed", () => {
    expect(run(4, 19, cls(17, ["legs"]))!.pick).toBe("upper");
    expect(run(4, 20, cls(18, ["legs"]))!.pick).toBe("upper");
    expect(run(4, 19, cls(17, ["upper", "legs"]))).toBeNull();
    expect(run(5, 20, cls(18, ["upper", "legs"]), gym(19, ["upper"]))!.pick).toBe("legs");
  });
  test("one missed workout is not paid for with extra sets on more than 3 days", () => {
    expect(run(7, 15)).toMatchObject({ days: 6, extra: [] });
    expect(run(7, 18, gym(15), gym(16), gym(17, ["upper"]))).toMatchObject({ pick: "legs", days: 3, extra: ["legs"] });
  });
  test("no extra work after training today, in the first week, or after a long break", () => {
    expect(run(4, 19, gym(15), { ...gym(19), at: "2026-12-19T01:00:00Z" })).toBeNull();
    const only = (w: Workout[]) => catchUp({ target: 4, now: day(19), workouts: w, counted: w.map((x) => x.at) });
    expect(only([])).toBeNull();
    expect(only([gym(15)])).toBeNull();
    expect(only([gym(1)])).toBeNull();
  });
});
