import { describe, expect, test } from "vitest";
import { pushToday, weakNow } from "./weak";

describe("weak muscles", () => {
  test("marked, then cleared the next time it is trained", () => {
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }])).toEqual(["vertical_push"]);
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }, { trained: ["vertical_push"], weak: [] }])).toEqual([]);
  });
  test("a muscle not trained keeps its mark", () => {
    expect(weakNow([{ trained: ["vertical_push"], weak: ["vertical_push"] }, { trained: ["squat"], weak: [] }])).toEqual(["vertical_push"]);
  });
  test("pushed on a normal day; safety comes first", () => {
    const day = { reduced: false, back: false, short: false, knee: false };
    expect(pushToday(["squat", "vertical_push"], day)).toEqual(["squat", "vertical_push"]);
    expect(pushToday(["squat", "vertical_push"], { ...day, knee: true })).toEqual(["vertical_push"]);
    for (const k of ["reduced", "back", "short"] as const) expect(pushToday(["squat"], { ...day, [k]: true })).toEqual([]);
  });
});
