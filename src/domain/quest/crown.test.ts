import { describe, expect, test } from "vitest";
import { CROWN_STEPS } from "../constants";
import { castleCrown, crownStage, newCrown } from "./crown";

describe("crownStage", () => {
  test("none before the first step, then one at each threshold", () => {
    expect(crownStage(0)).toBe(0);
    expect(CROWN_STEPS.map(crownStage)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(CROWN_STEPS.map((s) => crownStage(s - 1))).toEqual([0, 1, 2, 3, 4, 5]);
    expect(crownStage(500)).toBe(6);
  });
});

describe("newCrown", () => {
  test("only when a threshold is passed, and only the highest", () => {
    expect(newCrown(0, 1)).toBe(1);
    expect(newCrown(7, 8)).toBeNull();
    expect(newCrown(11, 13)).toBe(3); // a double step jumps over 12
    expect(newCrown(0, 12)).toBe(3);
    expect(newCrown(12, 11)).toBeNull();
  });
});

describe("castleCrown", () => {
  test("shows the crown at the end of this road", () => {
    expect(castleCrown(0)).toEqual({ stage: 3, thisRoad: true });
    expect(castleCrown(11)).toEqual({ stage: 3, thisRoad: true });
    expect(castleCrown(12)).toEqual({ stage: 4, thisRoad: true });
    expect(castleCrown(36)).toEqual({ stage: 5, thisRoad: true });
  });
  test("a road that earns none shows the next one as still ahead", () => {
    expect(castleCrown(24)).toEqual({ stage: 5, thisRoad: false });
    expect(castleCrown(60)).toEqual({ stage: 6, thisRoad: false });
  });
  test("after the last crown the castle keeps it", () => {
    expect(castleCrown(96)).toEqual({ stage: 6, thisRoad: true });
    expect(castleCrown(130)).toEqual({ stage: 6, thisRoad: true });
  });
});
