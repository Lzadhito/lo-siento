import { describe, expect, test } from "vitest";
import { suggestFocus, weakNow } from "./weak";

describe("weak muscles", () => {
  test("marked, then cleared the next time it is trained", () => {
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }])).toEqual(["vertical_push"]);
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }, { trained: ["vertical_push"], weak: [] }])).toEqual([]);
  });
  test("a muscle not trained keeps its mark", () => {
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }, { trained: ["squat"], weak: [] }])).toEqual(["vertical_push"]);
  });
  test("offers the matching focus only if it fits today", () => {
    expect(suggestFocus(["vertical_push"], () => true)).toEqual({ pattern: "vertical_push", focus: "upper" });
    expect(suggestFocus(["vertical_push", "squat"], (f) => f !== "upper")).toEqual({ pattern: "squat", focus: "legs" });
    expect(suggestFocus([], () => true)).toBeNull();
  });
});
