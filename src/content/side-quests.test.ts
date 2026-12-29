import { describe, expect, test } from "vitest";
import { activities, activitiesFor, questAction, questsOf, sideQuests, toggleQuest, wantsGym, WORKOUT } from "./index";

const ids = (list: { id: string }[]) => list.map((q) => q.id);

describe("side quests (FB-077)", () => {
  test("every quest is an activity Today can open, and an id the database takes", () => {
    for (const q of sideQuests) {
      expect(ids(activities)).toContain(q.id);
      expect(q.id).toMatch(/^[a-z][a-z0-9_]{0,31}$/);
    }
  });
  test("a profile from before, or with only unknown ids, is a gym profile", () => {
    for (const saved of [undefined, null, [], ["from_the_future"]]) {
      expect(ids(questsOf(saved))).toEqual([WORKOUT]);
      expect(wantsGym(saved)).toBe(true);
    }
  });
  test("sports only is not a gym profile, and picks keep the catalog order", () => {
    expect(ids(questsOf(["swimming", "padel"]))).toEqual(["padel", "swimming"]);
    expect(wantsGym(["swimming", "padel"])).toBe(false);
    expect(wantsGym(["padel", WORKOUT])).toBe(true);
  });
  test("a tap adds or removes one", () => {
    expect(toggleQuest([], "running")).toEqual(["running"]);
    expect(toggleQuest(["running"], WORKOUT)).toEqual([WORKOUT, "running"]);
    expect(toggleQuest([WORKOUT, "running"], "running")).toEqual([WORKOUT]);
  });
  test("Today lists the picks first and still has everything once", () => {
    const list = ids(activitiesFor(["yoga", "padel"]));
    expect(list.slice(0, 3)).toEqual(["padel", "yoga", WORKOUT]);
    expect([...list].sort()).toEqual(ids(activities).sort());
    expect(ids(activitiesFor(null))).toEqual(ids(activities));
  });
  test("the button says what happens", () => {
    const say = (id: string) => questAction(sideQuests.find((q) => q.id === id)!);
    expect(["padel", "hiit", "muay_thai", "walk", "bike"].map(say)).toEqual(["Log padel", "Log HIIT", "Log Muay Thai", "Start a walk", "Start a ride"]);
  });
});
