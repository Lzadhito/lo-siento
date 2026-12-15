import { describe, expect, test } from "vitest";
import { bringForward, restRemaining, glutePick, nextTemplate, readyToStepUp, warmupChoices, type WarmupOption } from "./session";

const opts: WarmupOption[] = [
  { id: "bike_warmup" },
  { id: "recumbent_bike" },
  { id: "stair_climber", knee_heavy: true },
  { id: "rowing_warmup", experienced_only: true },
];

describe("nextTemplate", () => {
  test("A when nothing is finished", () => expect(nextTemplate([])).toBe("A"));
  test("opposite of the last finished one", () => {
    expect(nextTemplate([{ template: "A", finished_at: "2026-12-14T00:00:00Z" }])).toBe("B");
    expect(
      nextTemplate([
        { template: "B", finished_at: "2026-12-16T00:00:00Z" },
        { template: "A", finished_at: "2026-12-14T00:00:00Z" },
      ]),
    ).toBe("A");
  });
  test("a long gap changes nothing", () => {
    expect(nextTemplate([{ template: "B", finished_at: "2026-01-01T00:00:00Z" }])).toBe("A");
  });
});

describe("warmupChoices", () => {
  test("rowing is always hidden, easy bike recommended", () => {
    const r = warmupChoices(opts, "bike_warmup", false);
    expect(r.options).not.toContain("rowing_warmup");
    expect(r.options).toContain("stair_climber");
    expect(r.recommended).toBe("bike_warmup");
  });
  test("knee mode hides the stair climber and recommends the recumbent bike", () => {
    const r = warmupChoices(opts, "bike_warmup", true);
    expect(r.options).not.toContain("stair_climber");
    expect(r.recommended).toBe("recumbent_bike");
  });
});

describe("step up / hip thrust", () => {
  const good = [12, 12, 12].map((reps) => ({ reps, reps_in_reserve: 2 }));
  test("needs every set at 12 with 2+ in reserve", () => {
    expect(readyToStepUp(good)).toBe(true);
    expect(readyToStepUp([...good.slice(0, 2), { reps: 11, reps_in_reserve: 3 }])).toBe(false);
    expect(readyToStepUp([...good.slice(0, 2), { reps: 12, reps_in_reserve: 1 }])).toBe(false);
    expect(readyToStepUp([...good.slice(0, 2), { reps: 12, reps_in_reserve: null }])).toBe(false);
    expect(readyToStepUp([])).toBe(false);
  });
  test("bridge first, thrust offered when ready", () => {
    expect(glutePick(null)).toEqual({ recommended: "glute_bridge", offerThrust: false });
    expect(glutePick(good)).toEqual({ recommended: "hip_thrust", offerThrust: true });
  });
});

describe("restRemaining", () => {
  test("counts down from the end time and never goes below zero", () => {
    expect(restRemaining(61_000, 1_000)).toBe(60);
    expect(restRemaining(61_000, 60_500)).toBe(1);
    expect(restRemaining(61_000, 70_000)).toBe(0);
    expect(restRemaining(null, 1_000)).toBe(0);
  });
  test("a screen that slept for 30 s still shows the right time", () => {
    expect(restRemaining(61_000, 31_000)).toBe(30);
  });
});

import { shortItems } from "./session";
test("short session keeps the first 3 exercises that are on today", () => {
  const items = [{ id: "a", skipped: true }, { id: "b", skipped: false }, { id: "c", skipped: false }, { id: "d", skipped: false }, { id: "e", skipped: false }];
  expect(shortItems(items, 3).map((i) => i.id)).toEqual(["b", "c", "d"]);
});

describe("bringForward (FB-010: weighted exercises in any order)", () => {
  const order = ["leg_press", "chest", "lat", "glute", "carry"];
  test("moves a later one to now, keeps the rest in order", () =>
    expect(bringForward(order, 1, "glute")).toEqual(["leg_press", "glute", "chest", "lat", "carry"]));
  test("the current one stays", () => expect(bringForward(order, 2, "lat")).toBe(order));
  test("an earlier (done) one is not pulled back", () => expect(bringForward(order, 3, "chest")).toBe(order));
  test("unknown item changes nothing", () => expect(bringForward(order, 0, "nope")).toBe(order));
  test("the ±30-minute cut is made before reordering, so the same 3 stay in", () => {
    const items = order.map((id) => ({ id, skipped: false }));
    const short = shortItems(items, 3).map((i) => i.id);
    expect(bringForward(short, 0, "lat").sort()).toEqual(["chest", "lat", "leg_press"]);
  });
});
