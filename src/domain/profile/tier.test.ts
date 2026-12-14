import { describe, expect, test } from "vitest";
import * as C from "../constants";
import { recommendTier, TIERS } from "./tier";

describe("tier recommendation", () => {
  test("recommends by sex only and always returns a listed tier", () => {
    for (const sex of ["M", "F"] as const) expect(TIERS.map((t) => t.id)).toContain(recommendTier(sex));
    expect(recommendTier("M")).not.toBe(recommendTier("F"));
  });
  test("constants are importable and sane", () => {
    expect(C.REST_MIN_S).toBeLessThan(C.REST_MAX_S);
    expect(C.SETS_FIRST_WEEK).toBeLessThan(C.SETS_LATER_WEEKS);
  });
});
