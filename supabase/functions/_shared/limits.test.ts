import { describe, expect, test } from "vitest";
import { aiLimits } from "./limits";

const from = (vars: Record<string, string>) => aiLimits((k) => vars[k]);

describe("AI limits", () => {
  test("defaults: 10 per person, 200 for the whole app", () => {
    expect(from({})).toEqual({ daily_limit: 10, global_limit: 200 });
  });
  test("secrets change both", () => {
    expect(from({ AI_DAILY_LIMIT: "5", AI_GLOBAL_DAILY_LIMIT: "0" })).toEqual({ daily_limit: 5, global_limit: 0 });
  });
  test("a typo falls back to the default, never to no limit", () => {
    expect(from({ AI_DAILY_LIMIT: "ten", AI_GLOBAL_DAILY_LIMIT: " " })).toEqual({ daily_limit: 10, global_limit: 200 });
    expect(from({ AI_DAILY_LIMIT: "Infinity", AI_GLOBAL_DAILY_LIMIT: "-1" })).toEqual({ daily_limit: 10, global_limit: 200 });
  });
});
