import { describe, expect, test } from "vitest";
import { hasDangerSign, isHeavySoreness, isKneeClean, isLegExercise, kneeModeOn, kneeStatus, setsForToday } from "./safety";

const ok = { score: 0, sharp: false, swelling: false, unstable: false };

describe("danger signs", () => {
  test("any listed sign stops", () => {
    for (const s of ["pain_down_legs", "numb_weak", "chest_pain", "dizzy", "short_breath"]) expect(hasDangerSign([s])).toBe(true);
    expect(hasDangerSign([])).toBe(false);
  });
});

describe("kneeStatus (RULES.md table)", () => {
  test("sharp, swollen or unstable stop legs", () => {
    for (const k of ["sharp", "swelling", "unstable"] as const) expect(kneeStatus({ ...ok, score: 1, [k]: true })).toBe("stop_legs");
  });
  test("1-3 and steady is knee-friendly", () => {
    expect(kneeStatus({ ...ok, score: 2 }, 2)).toBe("friendly");
    expect(kneeStatus({ ...ok, score: 3 })).toBe("friendly");
  });
  test("worse than last time stops legs", () => expect(kneeStatus({ ...ok, score: 3 }, 1)).toBe("stop_legs"));
  test("4+ stops legs (assumption)", () => expect(kneeStatus({ ...ok, score: 4 })).toBe("stop_legs"));
  test("no pain is none", () => expect(kneeStatus(ok)).toBe("none"));
});

describe("kneeModeOn", () => {
  const pain = { ...ok, score: 2 };
  test("no history is off", () => expect(kneeModeOn([])).toBe(false));
  test("recent pain is on", () => expect(kneeModeOn([ok, pain])).toBe(true));
  test("one clean session after pain is still on", () => expect(kneeModeOn([pain, ok])).toBe(true));
  test("two clean sessions end it", () => expect(kneeModeOn([pain, ok, ok])).toBe(false));
  test("isKneeClean", () => expect(isKneeClean(pain)).toBe(false));
});

describe("legs and sets", () => {
  test("squat and knee flexion are leg training, hinge is not", () => {
    expect([isLegExercise("squat"), isLegExercise("knee_flexion"), isLegExercise("hinge"), isLegExercise(null)]).toEqual([true, true, false, false]);
  });
  test("heavy soreness is 4 or 5", () => expect([3, 4, 5, null].map(isHeavySoreness)).toEqual([false, true, true, false]));
  test("each reason removes one set, never below one", () => {
    expect(setsForToday(3, { lowEnergy: false, heavySorenessLast: false })).toBe(3);
    expect(setsForToday(3, { lowEnergy: true, heavySorenessLast: false })).toBe(2);
    expect(setsForToday(3, { lowEnergy: true, heavySorenessLast: true })).toBe(1);
    expect(setsForToday(2, { lowEnergy: true, heavySorenessLast: true })).toBe(1);
  });
});
