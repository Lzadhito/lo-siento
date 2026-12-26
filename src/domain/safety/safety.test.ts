import { describe, expect, test } from "vitest";
import { handAreas, heavyLifts, allowedToday, handStatusFrom, restFor, hasDangerSign, isHeavySoreness, isKneeClean, isLegExercise, kneeFromChip, kneeModeOn, kneeStatus, setsForToday } from "./safety";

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
  test("the one-tap knee chip stops legs whatever came before; untapped is a clean check", () => {
    for (const prev of [null, 1, 4, 9]) expect(kneeStatus(kneeFromChip(true), prev)).toBe("stop_legs");
    expect(isKneeClean(kneeFromChip(false))).toBe(true);
  });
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

describe("hand rest", () => {
  test("areas round-trip for every answer", () => {
    for (const h of ["none", "left", "right", "both"] as const) expect(handStatusFrom(handAreas(h))).toBe(h);
  });
  test("both is one row per hand", () => expect(handAreas("both")).toEqual(["hand_left", "hand_right"]));
  test("no hurt hand changes nothing", () =>
    expect(restFor({ hand: "none", back: false }, { id: "chest_press", uses_hands: true }, [])).toEqual({ use: "chest_press", skipped: false }));
  test("a hands-free exercise stays", () => expect(restFor({ hand: "right", back: false }, { id: "leg_press" }, [])).toEqual({ use: "leg_press", skipped: false }));
  test("a gripping exercise takes a hands-free stand-in", () =>
    expect(restFor({ hand: "left", back: false }, { id: "goblet_squat", uses_hands: true }, [{ id: "bodyweight_box_squat" }])).toEqual({
      use: "bodyweight_box_squat",
      skipped: false,
    }));
  test("no hands-free stand-in: skipped, whichever hand", () => {
    for (const h of ["left", "right", "both"] as const)
      expect(restFor({ hand: h, back: false }, { id: "chest_press", uses_hands: true }, [{ id: "incline_pushup", uses_hands: true }]).skipped).toBe(true);
  });
  test("handsFree drops gripping options only when a hand hurts", () => {
    const list = [{ id: "bike" }, { id: "arm_bike", uses_hands: true as const }];
    expect(allowedToday(list, { hand: "none", back: false })).toHaveLength(2);
    expect(allowedToday(list, { hand: "both", back: false }).map((e) => e.id)).toEqual(["bike"]);
  });
});

test("a sore back rules out spine-loading moves and takes the supported stand-in", () => {
  const back = { hand: "none" as const, back: true };
  expect(restFor(back, { id: "cable_row", loads_back: true }, [{ id: "db_row" }])).toEqual({ use: "db_row", skipped: false });
  expect(restFor(back, { id: "farmer_carry", loads_back: true }, [])).toEqual({ use: "farmer_carry", skipped: true });
  expect(restFor(back, { id: "leg_press" }, [])).toEqual({ use: "leg_press", skipped: false });
});

describe("heavyLifts (RULES.md \"Barbell\")", () => {
  const o = { backSafe: false, pregnant: false, experienced: false, firstSession: "2026-12-01T05:00:00Z", now: "2026-12-29T05:00:00Z" };
  test("open 4 weeks after the first session, not a day sooner", () => {
    expect(heavyLifts(o)).toBe("open");
    expect(heavyLifts({ ...o, now: "2026-12-28T05:00:00Z" })).toBe("too_early");
    expect(heavyLifts({ ...o, firstSession: null })).toBe("too_early");
  });
  test("a regular gym-goer doesn't wait", () => expect(heavyLifts({ ...o, experienced: true, firstSession: null })).toBe("open"));
  test("back-safe moves and pregnancy win over everything", () => {
    expect(heavyLifts({ ...o, experienced: true, backSafe: true })).toBe("back_safe");
    expect(heavyLifts({ ...o, experienced: true, pregnant: true })).toBe("pregnant");
  });
});
