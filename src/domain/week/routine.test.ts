import { describe, expect, test } from "vitest";
import { nextGoodDay } from "./routine";

// Wednesday 30 Dec 2026 in Jakarta.
const wed = "2026-12-30T05:00:00.000Z";
const at = (day: string) => `${day}T05:00:00.000Z`;

describe("next good day (FB-058)", () => {
  test("nothing yet: today", () => expect(nextGoodDay([], wed)).toBe(0));
  test("a rest day between workouts", () => {
    expect(nextGoodDay([at("2026-12-30")], wed)).toBe(2);
    expect(nextGoodDay([at("2026-12-29")], wed)).toBe(1);
    expect(nextGoodDay([at("2026-12-28")], wed)).toBe(0);
  });
  test("the Jakarta day counts, not the UTC one", () => {
    expect(nextGoodDay(["2026-12-29T16:30:00.000Z"], "2026-12-29T17:30:00.000Z")).toBe(1);
  });
});
