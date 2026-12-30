import { describe, expect, it } from "vitest";
import { findSkillQuest, SKILL_QUESTS } from "../../content/skill-quests";
import { findExercise } from "../../content";
import { passTest, skillProgress, toggleUsed, usedToday, type State } from "./skill";

const quest = findSkillQuest("carry-child")!;
const at = (day: number) => `2027-01-${String(day).padStart(2, "0")}T05:00:00.000Z`;
const state: State = { started_at: at(1), tests_passed: 0, unlocked_at: null, used_days: [] };
const workouts = (n: number) => Array.from({ length: n }, (_, i) => at(2 + i));

describe("skillProgress", () => {
  it("starts at zero with the first test ahead", () => {
    expect(skillProgress(quest, [], state)).toEqual({ steps: 0, passed: 0, next: { at: 4, kg: 5, left: 4, ready: false }, unlocked: false });
  });

  it("only counts workouts since the quest was picked", () => {
    expect(skillProgress(quest, ["2026-12-01T05:00:00.000Z", at(2)], state).steps).toBe(1);
  });

  it("opens a test when its steps are reached, and waits for it to be passed", () => {
    expect(skillProgress(quest, workouts(4), state).next).toEqual({ at: 4, kg: 5, left: 0, ready: true });
    expect(skillProgress(quest, workouts(9), { ...state, tests_passed: 1 }).next).toEqual({ at: 8, kg: 8, left: 0, ready: true });
  });

  it("never goes past the last step, and unlocks only when the last test is passed", () => {
    const p = skillProgress(quest, workouts(20), { ...state, tests_passed: 2 });
    expect(p).toMatchObject({ steps: 12, unlocked: false, next: { at: 12, kg: 10, ready: true } });
  });

  it("stays unlocked even if the workouts are deleted", () => {
    expect(skillProgress(quest, [], { ...state, unlocked_at: at(9) })).toEqual({ steps: 12, passed: 3, next: null, unlocked: true });
  });
});

describe("passTest", () => {
  it("moves one test on and unlocks on the last", () => {
    expect(passTest(quest, state, at(5))).toEqual({ tests_passed: 1, unlocked_at: null });
    expect(passTest(quest, { ...state, tests_passed: 2 }, at(5))).toEqual({ tests_passed: 3, unlocked_at: at(5) });
  });
});

describe("used it", () => {
  it("counts a Jakarta day once, and a second tap takes it back", () => {
    const once = toggleUsed([], "2027-01-01T18:00:00.000Z"); // 2 Jan in Jakarta
    expect(once).toEqual(["2027-01-02"]);
    expect(usedToday({ used_days: once }, at(2))).toBe(true);
    expect(toggleUsed(once, at(2))).toEqual([]);
  });
});

describe("content", () => {
  it("builds each quest from moves that exist, with tests in order up to the last step", () => {
    for (const q of SKILL_QUESTS) {
      for (const id of q.builds) expect(findExercise(id), id).toBeDefined();
      expect(q.tests.map((t) => t.at)).toEqual([...q.tests.map((t) => t.at)].sort((a, b) => a - b));
      expect(q.tests.at(-1)!.at).toBe(q.steps);
    }
  });
});
