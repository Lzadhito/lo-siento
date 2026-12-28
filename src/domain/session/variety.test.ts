import { describe, expect, it } from "vitest";
import { waitedLongest } from "./variety";

describe("waitedLongest (FB-073)", () => {
  const pick = (used: Record<string, string>) => waitedLongest(["a", "b", "c"], (id) => used[id] ?? null);

  it("starts with the first of the list", () => expect(pick({})).toBe("a"));
  it("takes one that was never used before one that was", () => expect(pick({ a: "2026-12-20" })).toBe("b"));
  it("takes the oldest when all were used", () => expect(pick({ a: "2026-12-22", b: "2026-12-20", c: "2026-12-21" })).toBe("b"));
  it("has nothing to give for an empty list", () => expect(waitedLongest([], () => null)).toBeUndefined());
});
