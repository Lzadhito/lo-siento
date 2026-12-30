import { questSteps } from "../quest/quest";
import { localDate } from "../week/week";

// FB-088: a skill quest is earned by training (steps) and proven by small real tests. Rules in docs/RULES.md "Skill quest".

export type Test = { at: number; kg: number };
export type Definition = { steps: number; tests: readonly Test[] };
export type State = { started_at: string; tests_passed: number; unlocked_at: string | null; used_days: readonly string[] };

export type SkillProgress = {
  /** 0 to the quest's steps. */
  steps: number;
  passed: number;
  /** The test ahead, or null once the skill is unlocked. */
  next: (Test & { left: number; ready: boolean }) | null;
  unlocked: boolean;
};

/**
 * `counted` are the finish times of workouts that count (RULES.md "Complete week"). Only those since the quest was picked
 * move it, the same way they move the road (double step for coming back). Nothing ever moves it back except deleting a
 * workout, and an unlocked skill stays.
 */
export function skillProgress(def: Definition, counted: readonly string[], state: State): SkillProgress {
  const steps = Math.min(questSteps(counted.filter((at) => at >= state.started_at)).steps, def.steps);
  const unlocked = state.unlocked_at !== null;
  const passed = unlocked ? def.tests.length : Math.min(state.tests_passed, def.tests.length);
  const test = unlocked ? undefined : def.tests[passed];
  return {
    steps: unlocked ? def.steps : steps,
    passed,
    next: test ? { ...test, left: Math.max(0, test.at - steps), ready: steps >= test.at } : null,
    unlocked,
  };
}

/** What passing the test ahead saves. Passing the last one unlocks the skill. */
export function passTest(def: Definition, state: State, now: string): Pick<State, "tests_passed" | "unlocked_at"> {
  const passed = Math.min(state.tests_passed + 1, def.tests.length);
  return { tests_passed: passed, unlocked_at: state.unlocked_at ?? (passed === def.tests.length ? now : null) };
}

export const usedToday = (state: Pick<State, "used_days">, now: Date | string) => state.used_days.includes(localDate(now));

/** "Used it today" counts a day once; tapping again takes it back. */
export function toggleUsed(days: readonly string[], now: Date | string): string[] {
  const today = localDate(now);
  return days.includes(today) ? days.filter((d) => d !== today) : [...days, today].sort();
}
