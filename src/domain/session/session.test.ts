import { describe, expect, test } from "vitest";
import { restRemaining, focusForToday, glutePick, fittingLabel, nextInPackage, nextTemplate, readyToStepUp, warmupChoices, type WarmupOption } from "./session";

const opts: WarmupOption[] = [
  { id: "bike_warmup" },
  { id: "recumbent_bike" },
  { id: "stair_climber", knee_heavy: true },
  { id: "rowing_warmup" },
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
  test("a focus session doesn't move the rotation (FB-024)", () => {
    expect(
      nextTemplate([
        { template: "A", finished_at: "2026-12-14T00:00:00Z", focus: null },
        { template: "B", finished_at: "2026-12-15T00:00:00Z", focus: "legs" },
      ]),
    ).toBe("B");
    expect(nextTemplate([{ template: "A", finished_at: "2026-12-15T00:00:00Z", focus: "core" }])).toBe("A");
  });
  test("a long gap changes nothing", () => {
    expect(nextTemplate([{ template: "B", finished_at: "2026-01-01T00:00:00Z" }])).toBe("A");
  });
});

describe("warmupChoices", () => {
  test("every option is there, easy bike recommended (FB-002)", () => {
    const r = warmupChoices(opts, "bike_warmup", false);
    expect(r.options).toEqual(opts.map((o) => o.id));
    expect(r.recommended).toBe("bike_warmup");
  });
  test("knee mode hides the stair climber and recommends the recumbent bike", () => {
    const r = warmupChoices(opts, "bike_warmup", true);
    expect(r.options).toEqual(["bike_warmup", "recumbent_bike", "rowing_warmup"]);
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


describe("focusForToday (FB-024)", () => {
  test("no pick stays the recommendation", () => expect(focusForToday(null, "none")).toBeNull());
  test("a pick stays as picked", () => expect(focusForToday("chest", "stop_legs")).toBe("chest"));
  test("legs become upper body when the knee says stop legs", () => expect(focusForToday("legs", "stop_legs")).toBe("upper"));
  test("legs stay legs in knee-friendly mode", () => expect(focusForToday("legs", "friendly")).toBe("legs"));
  test("upper or chest become legs with a hurt hand", () => {
    expect(focusForToday("upper", "none", true)).toBe("legs");
    expect(focusForToday("chest", "friendly", true)).toBe("legs");
    expect(focusForToday("arms", "none", true)).toBe("legs");
  });
  test("a hurt hand and a stop-legs knee turn every pick into core", () => {
    for (const f of [null, "upper", "chest", "legs", "core", "functional"]) expect(focusForToday(f, "stop_legs", true)).toBe("core");
  });
  test("Grip & core becomes Core with a hurt hand (FB-040)", () => {
    expect(focusForToday("grip", "none", true)).toBe("core");
    expect(focusForToday("grip", "stop_legs")).toBe("grip");
  });
  test("Powerlifting gives way to Barbell when heavy lifts are off or the legs rest (FB-019)", () => {
    expect(focusForToday("powerlifting", "none")).toBe("powerlifting");
    expect(focusForToday("powerlifting", "none", false, true)).toBe("barbell");
    expect(focusForToday("powerlifting", "stop_legs")).toBe("barbell");
    expect(focusForToday("barbell", "none", false, true)).toBe("barbell");
    expect(focusForToday("powerlifting", "none", true)).toBe("legs");
    expect(focusForToday("barbell", "none", true)).toBe("legs");
  });
  test("other picks stay with a hurt hand", () => expect(focusForToday("functional", "none", true)).toBe("functional"));
});

describe("packages (FB-063)", () => {
  const ids = ["p1", "p2", "p3"];
  const at = (day: number, focus: string | null) => ({ finished_at: `2026-12-${day}T00:00:00Z`, focus });
  test("starts with the first, then takes turns, and starts again", () => {
    expect(nextInPackage(ids, [])).toBe("p1");
    expect(nextInPackage(ids, [at(10, "p1")])).toBe("p2");
    expect(nextInPackage(ids, [at(12, "p3"), at(10, "p1")])).toBe("p1");
  });
  test("anything else in between doesn't move it", () => {
    expect(nextInPackage(ids, [at(10, "p1"), at(12, "chest"), at(14, null)])).toBe("p2");
  });
  test("a hurt hand rests it for Legs & glutes, with the knee for Core; a knee or back alone keeps it", () => {
    expect(focusForToday("p1", "none", true, false, true)).toBe("legs");
    expect(focusForToday("p1", "stop_legs", true, false, true)).toBe("core");
    expect(focusForToday("p1", "stop_legs", false, true, true)).toBe("p1");
  });
});

describe("fittingLabel", () => {
  const labels = ["Push", "Climb", "Pull", "Carry"];
  const notClimb = (l: string) => l !== "Climb";
  test("the next untrained day that fits, after the due one", () => {
    expect(fittingLabel(labels, ["Push"], "Climb", notClimb)).toBe("Pull");
  });
  test("only the day that doesn't fit is left: a trained one that fits", () => {
    expect(fittingLabel(labels, ["Push", "Pull", "Carry"], "Climb", notClimb)).toBe("Pull");
  });
  test("nothing fits", () => {
    expect(fittingLabel(labels, [], "Climb", () => false)).toBeNull();
  });
});
