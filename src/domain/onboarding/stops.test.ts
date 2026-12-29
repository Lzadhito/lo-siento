import { describe, expect, test } from "vitest";
import { walkRoad } from "./stops";

const all = new Set(["display_name", "birth_year", "height_cm", "weight_kg", "sex"]);

describe("walkRoad", () => {
  test("starts at the first stop", () => {
    expect(walkRoad({}, all)).toEqual({ stops: { who: "here", body: "ahead", plan: "ahead", bag: "ahead" }, atThrone: false });
  });
  test("a finished stop gets a flag and the avatar moves on", () => {
    expect(walkRoad({}, new Set(["height_cm", "sex"])).stops).toMatchObject({ who: "done", body: "here" });
  });
  test("one wrong answer keeps a stop open", () => {
    expect(walkRoad({}, new Set(["birth_year"])).stops).toMatchObject({ who: "here", body: "done" });
  });
  test("one answer finishes an optional stop, an empty one doesn't", () => {
    expect(walkRoad({ days: [], treat: "  ", remind_hour: null }, new Set()).stops).toMatchObject({ plan: "here", bag: "ahead" });
    for (const a of [{ days: [0] }, { level: "steady" as const }, { old_back: true }, { old_knee: true }]) expect(walkRoad(a, new Set()).stops.plan).toBe("done");
    for (const a of [{ remind_hour: 7 }, { treat: "Socks" }]) expect(walkRoad(a, new Set()).stops.bag).toBe("done");
  });
  test("a later stop can be finished first; the avatar waits at the open one", () => {
    expect(walkRoad({ treat: "Socks" }, all).stops).toEqual({ who: "here", body: "ahead", plan: "ahead", bag: "done" });
  });
  test("all four done: at the throne", () => {
    expect(walkRoad({ days: [1], remind_hour: 18 }, new Set())).toEqual({ stops: { who: "done", body: "done", plan: "done", bag: "done" }, atThrone: true });
  });
});
