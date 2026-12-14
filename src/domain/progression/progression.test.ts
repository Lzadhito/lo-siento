import { describe, expect, test } from "vitest";
import { calibrate, dropBy, isCalibrating, nextLoad, stepDown, stepUp, type NextLoadInput } from "./progression";

describe("calibration (first 2 sessions)", () => {
  test("5+ left in reserve goes up", () => expect(calibrate({ reps: 10, reps_in_reserve: 5, formBroke: false })).toBe("up"));
  test("2-4 left keeps", () => {
    expect(calibrate({ reps: 10, reps_in_reserve: 4, formBroke: false })).toBe("keep");
    expect(calibrate({ reps: 10, reps_in_reserve: 2, formBroke: false })).toBe("keep");
  });
  test("under 8 reps or broken form goes down", () => {
    expect(calibrate({ reps: 7, reps_in_reserve: 0, formBroke: false })).toBe("down");
    expect(calibrate({ reps: 10, reps_in_reserve: 3, formBroke: true })).toBe("down");
  });
  test("calibrating covers the first two sessions only", () => {
    expect([0, 1, 2].map(isCalibrating)).toEqual([true, true, false]);
  });
});

describe("steps", () => {
  test("machine 2.5, dumbbell 2, bodyweight to first dumbbell", () => {
    expect(stepUp(40, "machine")).toBe(42.5);
    expect(stepUp(8, "dumbbell")).toBe(10);
    expect(stepUp("bodyweight", "dumbbell")).toBe(4);
    expect(stepUp("bodyweight", "machine")).toBe("bodyweight");
  });
  test("down never goes below the smallest load", () => {
    expect(stepDown(20, "machine")).toBe(17.5);
    expect(stepDown(2, "dumbbell")).toBe("bodyweight");
    expect(stepDown(2.5, "machine")).toBe(2.5);
  });
  test("dropBy rounds to a settable load and always drops", () => {
    expect(dropBy(40, 0.2, "machine")).toBe(32.5);
    expect(dropBy(20, 0.1, "machine")).toBe(17.5);
    expect(dropBy(5, 0.1, "machine")).toBe(2.5);
  });
});

const base: NextLoadInput = {
  current: 40,
  kind: "machine",
  sets: [12, 12, 12].map((reps) => ({ reps, reps_in_reserve: 2 })),
  recentBestReps: [12, 12],
  painStopped: false,
  daysSincePrevious: 3,
};

describe("nextLoad", () => {
  test("all sets at 12 with 2+ in reserve: up", () => expect(nextLoad(base)).toEqual({ load: 42.5, reason: "up" }));
  test("a normal session keeps the load", () => {
    expect(nextLoad({ ...base, sets: [{ reps: 11, reps_in_reserve: 2 }] }).reason).toBe("keep");
  });
  test("sharp pain: down 20%", () => expect(nextLoad({ ...base, painStopped: true })).toEqual({ load: 32.5, reason: "pain" }));
  test("two sessions under 10 reps: down 10%", () => {
    const r = nextLoad({ ...base, sets: [{ reps: 8, reps_in_reserve: 0 }], recentBestReps: [9, 8] });
    expect(r).toEqual({ load: 35, reason: "weak" });
  });
  test("one weak session is not enough", () => {
    expect(nextLoad({ ...base, sets: [{ reps: 8, reps_in_reserve: 0 }], recentBestReps: [8, 11] }).reason).toBe("keep");
  });
  test("over 2 weeks off: down 10%", () => {
    expect(nextLoad({ ...base, daysSincePrevious: 15 })).toEqual({ load: 35, reason: "break" });
    expect(nextLoad({ ...base, daysSincePrevious: 14 }).reason).toBe("up");
  });
  test("pain wins over everything", () => {
    expect(nextLoad({ ...base, painStopped: true, daysSincePrevious: 30 }).reason).toBe("pain");
  });
});
