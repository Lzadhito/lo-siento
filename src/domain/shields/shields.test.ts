import { describe, expect, test } from "vitest";
import { emblemOf, paint, type ShieldWorkout } from "./shields";

const parts = (...ids: string[][]) => ids.map((list) => ({ ids: list }));
let n = 0;
const w = (focus: string, sets = 3): ShieldWorkout => ({ id: `s${++n}`, finished_at: `2027-01-${String(n).padStart(2, "0")}T05:00:00Z`, focus, sets });

describe("paint", () => {
  const three = parts(["a"], ["b"], ["c", "old_c"]);

  test("any order finishes the shield, repeats count but paint nothing", () => {
    const p = paint(three, [w("c"), w("c"), w("a"), w("b")]);
    expect(p.finished).toHaveLength(1);
    expect(p.finished[0]).toMatchObject({ workouts: 4, sets: 12 });
    expect(p.painted).toEqual([false, false, false]);
    expect(p.paintedBy.size).toBe(3);
  });

  test("an old id paints its part and other days are ignored", () => {
    expect(paint(three, [w("old_c"), w("upper")]).painted).toEqual([false, false, true]);
  });

  test("Push & Pull needs two of each", () => {
    const pp = parts(["p1", "p3"], ["p2", "p4"], ["p1", "p3"], ["p2", "p4"]);
    expect(paint(pp, [w("p1"), w("p3"), w("p1")]).painted).toEqual([true, false, true, false]);
    expect(paint(pp, [w("p1"), w("p2"), w("p3"), w("p4")]).finished).toHaveLength(1);
  });

  test("any four of one kind fill a count shield", () => {
    const four = parts(["x"], ["x"], ["x"], ["x"]);
    const p = paint(four, [w("x"), w("x"), w("x"), w("x"), w("x")]);
    expect(p.finished).toHaveLength(1);
    expect(p.painted).toEqual([true, false, false, false]);
  });

  test("a workout taken away takes the shield back", () => {
    const all = [w("a"), w("b"), w("c")];
    expect(paint(three, all).finished).toHaveLength(1);
    const p = paint(three, all.slice(0, 2));
    expect(p.finished).toHaveLength(0);
    expect(p.painted).toEqual([true, true, false]);
  });
});

test("eight emblems, then again with a gold rim", () => {
  expect(emblemOf(1)).toEqual({ emblem: "tower", rim: false });
  expect(emblemOf(8)).toEqual({ emblem: "dragon", rim: false });
  expect(emblemOf(9)).toEqual({ emblem: "tower", rim: true });
});
