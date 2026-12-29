import { CROWN_STEPS, PATH_STEPS } from "../constants";
import { pathOf } from "./quest";

// FB-054: the crown is worked out from the quest steps, like the path. Rules in docs/RULES.md "Crowns".

/** 0 before the first step, then 1 to 6. */
export const crownStage = (steps: number): number => CROWN_STEPS.filter((s) => steps >= s).length;

/** The crown earned by going from one step total to another: the highest one passed, or null. */
export function newCrown(from: number, to: number): number | null {
  const stage = crownStage(to);
  return stage > crownStage(from) ? stage : null;
}

/** Workouts to the next crown, or null once all six are earned. */
export const toNextCrown = (steps: number): number | null => {
  const next = CROWN_STEPS.find((s) => s > steps);
  return next === undefined ? null : next - steps;
};

/** The crown waiting at the castle, and whether finishing this road earns it. After the last crown it stays there. */
export function castleCrown(steps: number): { stage: number; thisRoad: boolean } {
  const have = crownStage(steps);
  if (have === CROWN_STEPS.length) return { stage: have, thisRoad: true };
  const atEnd = crownStage(pathOf(steps).start + PATH_STEPS);
  return atEnd > have ? { stage: atEnd, thisRoad: true } : { stage: have + 1, thisRoad: false };
}
