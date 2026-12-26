import { describe, expect, test } from "vitest";
import { easedAfterBreak, prefill, type LastSet } from "./guide";

const sets = (load: number, reps: number[], rir: number | null = 2): LastSet[] => reps.map((r) => ({ load, reps: r, reps_in_reserve: rir }));
const base = { bottom: 10, plannedSets: 3, reduced: false };

describe("prefill", () => {
  test("same load: reps from last time", () => {
    expect(prefill({ ...base, lastSets: sets(20, [12, 11, 10]), load: 20 })).toEqual({ sets: 3, reps: [12, 11, 10] });
  });
  test("changed load starts at the bottom of the range", () => {
    expect(prefill({ ...base, lastSets: sets(20, [12, 12, 12]), load: 22.5 }).reps).toEqual([10, 10, 10]);
  });
  test("no history: planned sets at the bottom", () => {
    expect(prefill({ ...base, lastSets: null, load: 20 })).toEqual({ sets: 3, reps: [10, 10, 10] });
  });
  test("an added set comes back, unless today removes a set", () => {
    const lastSets = sets(20, [12, 11, 10, 9]);
    expect(prefill({ ...base, lastSets, load: 20 }).sets).toBe(4);
    expect(prefill({ ...base, lastSets, load: 20, plannedSets: 2, reduced: true })).toEqual({ sets: 2, reps: [12, 11] });
  });
  test("fewer sets last time keeps the planned count and repeats the last reps", () => {
    expect(prefill({ ...base, lastSets: sets(20, [12]), load: 20 })).toEqual({ sets: 3, reps: [12, 12, 12] });
  });
});

describe("prefill with a weight per set (FB-046)", () => {
  test("a lighter last set doesn't lend its reps to today's weight", () => {
    const lastSets = [...sets(20, [11, 10]), ...sets(15, [14])];
    expect(prefill({ ...base, lastSets, load: 20 })).toEqual({ sets: 3, reps: [11, 10, 10] });
  });
});

describe("easedAfterBreak", () => {
  const now = "2026-12-22T00:00:00Z";
  const old = "2026-12-01T00:00:00Z";
  test("more than 14 days off eases a stale load once", () => {
    expect(easedAfterBreak(40, "machine", { daysSinceLastSession: 21, savedAt: old, now })).toBe(35);
    expect(easedAfterBreak(35, "machine", { daysSinceLastSession: 21, savedAt: now, now })).toBe(35);
  });
  test("14 days or less, or no history, changes nothing", () => {
    expect(easedAfterBreak(40, "machine", { daysSinceLastSession: 14, savedAt: old, now })).toBe(40);
    expect(easedAfterBreak(40, "machine", { daysSinceLastSession: null, savedAt: old, now })).toBe(40);
  });
});
