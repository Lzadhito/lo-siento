import { describe, expect, test } from "vitest";
import { walkRoad } from "./stops";

const all = new Set(["display_name", "birth_year", "height_cm", "weight_kg", "sex", "side_quests"]);

describe("walkRoad", () => {
  test("starts at the first stop", () => {
    expect(walkRoad({}, all)).toEqual({ stops: { who: "here", body: "ahead", plan: "ahead", bag: "ahead" }, atThrone: false });
  });
  test("a finished stop gets a flag and the avatar moves on", () => {
    expect(walkRoad({}, new Set(["height_cm", "sex", "side_quests"])).stops).toMatchObject({ who: "done", body: "here" });
  });
  test("one wrong answer keeps a stop open", () => {
    expect(walkRoad({}, new Set(["birth_year", "side_quests"])).stops).toMatchObject({ who: "here", body: "done" });
  });
  test("the plan needs a side quest, whatever else is answered (FB-077)", () => {
    expect(walkRoad({ days: [0], old_back: true }, new Set(["side_quests"])).stops.plan).toBe("here");
    expect(walkRoad({ side_quests: ["padel"] }, new Set()).stops.plan).toBe("done");
  });
  test("one answer finishes the optional stop, an empty one doesn't", () => {
    expect(walkRoad({ treat: "  ", remind_hour: null }, new Set()).stops).toMatchObject({ plan: "done", bag: "here" });
    for (const a of [{ remind_hour: 7 }, { treat: "Socks" }]) expect(walkRoad(a, new Set()).stops.bag).toBe("done");
  });
  test("a later stop can be finished first; the avatar waits at the open one", () => {
    expect(walkRoad({ treat: "Socks" }, all).stops).toEqual({ who: "here", body: "ahead", plan: "ahead", bag: "done" });
  });
  test("all four done: at the throne", () => {
    expect(walkRoad({ days: [1], remind_hour: 18 }, new Set())).toEqual({ stops: { who: "done", body: "done", plan: "done", bag: "done" }, atThrone: true });
  });
});
