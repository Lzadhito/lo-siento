import { describe, expect, test } from "vitest";
import { endPart, endsOf, partAt, partsOf } from "./workTimer";

const carry = partsOf({ seconds: 30, ready: true });
const sides = partsOf({ seconds: 20, ready: true, eachSide: true });

describe("a countdown (FB-074)", () => {
  test("a carry: 5 seconds to get ready, then the time", () => {
    expect(endsOf(carry)).toEqual([5, 35]);
    expect(partAt(carry, 0)).toMatchObject({ part: { kind: "ready" }, left: 5 });
    expect(partAt(carry, 4_999)).toMatchObject({ part: { kind: "ready" }, left: 1 });
    expect(partAt(carry, 5_000)).toMatchObject({ part: { kind: "go" }, left: 30 });
    expect(partAt(carry, 35_000)).toBeNull();
  });

  test("each side has its own time, with 5 seconds to switch", () => {
    expect(endsOf(sides)).toEqual([5, 25, 30, 50]);
    expect(partAt(sides, 26_000)).toMatchObject({ part: { kind: "ready", side: 2 }, left: 4 });
    expect(partAt(sides, 31_000)).toMatchObject({ part: { kind: "go", side: 2 }, left: 19 });
  });

  test("a warm-up starts right away", () => {
    expect(partsOf({ seconds: 300 })).toEqual([{ kind: "go", side: null, seconds: 300 }]);
  });
});

describe("ending a part early", () => {
  test("while getting ready it starts the move now", () => {
    expect(endPart(carry, 2_000)).toEqual({ left: [{ kind: "go", side: null, seconds: 30 }], seconds: 30 });
  });

  test("during the move it keeps the seconds done", () => {
    expect(endPart(carry, 5_000 + 17_900)).toEqual({ left: [], seconds: 17 });
    expect(endPart(carry, 5_100).seconds).toBe(1);
  });

  test("the other side gets the same time", () => {
    expect(endPart(sides, 5_000 + 12_000)).toEqual({ left: [{ kind: "ready", side: 2, seconds: 5 }, { kind: "go", side: 2, seconds: 12 }], seconds: 12 });
  });

  test("after the end it is the full time", () => {
    expect(endPart(sides, 99_000)).toEqual({ left: [], seconds: 20 });
  });
});
