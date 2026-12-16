import { describe, expect, test } from "vitest";
import { isLevelId, LEVELS, levelOf, recommendLevel } from "./level";
import { recommendTier } from "./tier";

describe("levels (FB-003)", () => {
  test("three levels, each maps to a known tier", () => {
    expect(LEVELS.map((l) => l.id)).toEqual(["starting", "steady", "strong"]);
    for (const l of LEVELS) expect(["tier_1", "tier_2"]).toContain(l.tier);
  });
  test("only the top level gets full sets from the start and the rowing warm-up", () => {
    expect(LEVELS.filter((l) => l.fullSetsFromStart).map((l) => l.id)).toEqual(["strong"]);
    expect(LEVELS.filter((l) => l.experienced).map((l) => l.id)).toEqual(["strong"]);
  });
  test("old profiles read their level from the tier", () => {
    expect(levelOf({ tier: "tier_1" }).id).toBe("steady");
    expect(levelOf({ tier: "tier_2" }).id).toBe("starting");
    expect(levelOf({}).id).toBe("starting");
    expect(levelOf({ level: "strong", tier: "tier_2" }).id).toBe("strong");
  });
  test("recommendation keeps the same starting weights as before", () => {
    for (const sex of ["M", "F"] as const) expect(LEVELS.find((l) => l.id === recommendLevel(sex))!.tier).toBe(recommendTier(sex));
    expect(recommendLevel("M")).not.toBe("strong");
    expect(recommendLevel("F")).not.toBe("strong");
  });
  test("names never rank or judge", () => {
    for (const l of LEVELS) expect(`${l.label} ${l.why}`).not.toMatch(/\b(newbie|beginner|expert|advanced|weak|fail)\b/i);
  });
  test("isLevelId", () => {
    expect(isLevelId("steady")).toBe(true);
    expect(isLevelId("expert")).toBe(false);
  });
});
