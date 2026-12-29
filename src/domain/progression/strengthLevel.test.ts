import { describe, expect, test } from "vitest";
import { levelBase, roadOf, strengthOf, type LevelSet } from "./strengthLevel";

const sets = (kg: number, ...reps: number[]): LevelSet[] => reps.map((r) => ({ kg, reps: r }));
const level = (kg: number, reps = 10, base = 10) => strengthOf([sets(kg, reps, reps)], base)!.level;

describe("strength level (FB-075)", () => {
  test("one level per 10% over the lighter start", () => {
    expect([10, 15, 20, 22.5, 25, 30, 40].map((kg) => level(kg))).toEqual([1, 5, 8, 9, 10, 12, 15]);
    expect(level(11)).toBe(2);
  });
  test("under the start is level 1 with an empty bar", () => {
    expect(strengthOf([sets(5, 10, 10)], 10)).toMatchObject({ level: 1 });
    expect(strengthOf([sets(5, 10, 10)], 10)!.toNext).toBeCloseTo(0);
  });
  test("more reps move the bar, up to 25", () => {
    const at = (reps: number) => strengthOf([sets(20, reps, reps)], 10)!;
    expect(at(11).toNext).toBeGreaterThan(at(10).toNext);
    expect(at(40)).toMatchObject({ level: at(25).level, toNext: at(25).toNext });
  });
  test("the second-best set of a workout counts", () => {
    expect(strengthOf([[...sets(30, 10), ...sets(20, 10, 10)]], 10)!.set.kg).toBe(20);
    expect(strengthOf([sets(30, 10)], 10)).toBeNull();
  });
  test("never drops after a lighter workout", () => {
    expect(strengthOf([sets(30, 10, 10), sets(20, 10, 10)], 10)!.level).toBe(12);
  });
  test("no weight, no level", () => {
    expect(strengthOf([sets(0, 15, 15)], 10)).toBeNull();
    expect(strengthOf([], 10)).toBeNull();
  });
  test("level 1's weight", () => {
    expect(levelBase(20, "machine")).toBe(20);
    expect(levelBase("bodyweight", "dumbbell")).toBe(4);
    expect(levelBase("bodyweight", "barbell")).toBe(10);
    expect(levelBase("bodyweight", "machine")).toBeNull();
  });
});

describe("road", () => {
  const road = (kg: number, reps: number, base: number, kind: "machine" | "dumbbell" = "machine") =>
    roadOf(strengthOf([sets(kg, reps, reps)], base)!, base, kind).map((s) => [s.state, s.kg, s.level]);
  test("weights the machine has, each with its level", () => {
    expect(road(20, 10, 10)).toEqual([["done", 17.5, 6], ["here", 20, 8], ["next", 22.5, 9], ["ahead", 25, 10], ["ahead", 27.5, 11], ["ahead", 30, 12]]);
  });
  test("a weight that gives no new level is no stop", () => {
    expect(road(20, 15, 10)[2]).toEqual(["next", 25, 10]);
    const heavy = road(100, 10, 20).map((s) => s[2]);
    expect(new Set(heavy).size).toBe(heavy.length);
  });
  test("level 1 has nothing behind it", () => {
    expect(road(10, 10, 10)[0]![0]).toBe("here");
  });
  test("light dumbbells go up by 1 kg", () => {
    expect(road(5, 10, 3, "dumbbell").slice(1, 3)).toEqual([["here", 5, 6], ["next", 6, 8]]);
  });
  test("ends at the heaviest weight that can be typed", () => {
    expect(road(500, 10, 20).at(-1)![0]).toBe("here");
  });
});
