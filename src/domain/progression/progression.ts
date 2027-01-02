import {
  BODYWEIGHT_TOP_REPS,
  BOTTOM_REPS,
  CALIBRATION_SESSIONS,
  CALIBRATION_UP_RIR,
  CARRY_GOAL_S,
  CARRY_TOP_EXTRA_S,
  DROP_AFTER_PAIN,
  DROP_AFTER_WEAK_SESSIONS,
  FIRST_BARBELL_KG,
  FIRST_DUMBBELL_KG,
  GOAL_SETS,
  LANDING_REPS,
  LIGHT_DUMBBELL_BELOW_KG,
  LIGHT_DUMBBELL_STEP_KG,
  LOAD_MAX_KG,
  MIN_RIR_FOR_UP,
  MIN_SETS_FOR_UP,
  STEP_KG,
  STEP_SHARE,
  TOP_REPS,
  TOP_REPS_BY_STEP,
} from "../constants";
import type { SetResult } from "../session/session";
import type { LastSet } from "./guide";

/** "bodyweight" means no added load. */
export type Load = number | "bodyweight";
export type EquipmentKind = "machine" | "dumbbell" | "barbell";

/** A logged set with its weight. */
export type LoadedSet = SetResult & { load: Load };
export type Move = "up" | "keep" | "down";

/** True while the exercise is still being calibrated (first 2 sessions, replacements included). */
export const isCalibrating = (sessionsDoneOnThisExercise: number): boolean =>
  sessionsDoneOnThisExercise < CALIBRATION_SESSIONS;

/** Two decimals, so steps from a typed weight don't show float noise. */
const roundKg = (kg: number) => Math.round(kg * 100) / 100;

/**
 * A weight typed by hand (FB-035), with a comma or a dot. Null when it isn't usable, so the old weight stays.
 * 0 means bodyweight, except on a machine, which has no bodyweight setting.
 */
export function parseLoad(text: string, kind: EquipmentKind): Load | null {
  const t = text.trim().replace(",", ".");
  if (!/^(\d+\.?\d*|\.\d+)$/.test(t)) return null;
  const kg = roundKg(Number(t));
  if (kg > LOAD_MAX_KG) return null;
  if (kg === 0) return kind !== "machine" ? "bodyweight" : null;
  return kg;
}

/** The smallest step the equipment allows. The − and + buttons move by this. */
const smallestStep = (kg: number, kind: EquipmentKind): number =>
  kind === "dumbbell" && kg < LIGHT_DUMBBELL_BELOW_KG ? LIGHT_DUMBBELL_STEP_KG : STEP_KG[kind];

export function stepUp(load: Load, kind: EquipmentKind): Load {
  if (load === "bodyweight") return kind === "machine" ? "bodyweight" : kind === "barbell" ? FIRST_BARBELL_KG : FIRST_DUMBBELL_KG;
  return roundKg(load + smallestStep(load, kind));
}

export function stepDown(load: Load, kind: EquipmentKind): Load {
  if (load === "bodyweight") return "bodyweight";
  // From 10 kg down, a dumbbell takes the light steps.
  const step = kind === "dumbbell" && load <= LIGHT_DUMBBELL_BELOW_KG ? LIGHT_DUMBBELL_STEP_KG : STEP_KG[kind];
  const next = roundKg(load - step);
  return next <= 0 ? (kind !== "machine" ? "bodyweight" : load) : next;
}

/** One automatic step: about 5% of the load, in steps the equipment has, and at least one of them (RULES.md "Steps"). */
function autoStep(kg: number, kind: EquipmentKind): number {
  const step = smallestStep(kg, kind);
  return Math.max(1, Math.round((kg * STEP_SHARE) / step)) * step;
}

export const increase = (load: Load, kind: EquipmentKind): Load =>
  load === "bodyweight" ? stepUp(load, kind) : Math.min(LOAD_MAX_KG, roundKg(load + autoStep(load, kind)));

export function decrease(load: Load, kind: EquipmentKind): Load {
  if (load === "bodyweight") return load;
  const step = autoStep(load, kind);
  return step > smallestStep(load, kind) ? roundKg(load - step) : stepDown(load, kind);
}

/** Cut a load by a fraction and round to the equipment's step so it can be set on the machine. */
export function dropBy(load: Load, fraction: number, kind: EquipmentKind): Load {
  if (load === "bodyweight") return "bodyweight";
  const step = smallestStep(load * (1 - fraction), kind);
  const rounded = Math.round((load * (1 - fraction)) / step) * step;
  if (rounded >= load) return stepDown(load, kind);
  return rounded <= 0 ? (kind !== "machine" ? "bodyweight" : step) : rounded;
}

/** The reps every set has to reach before the weight goes up: more when the next step is a big jump. */
export const topReps = (load: Load, kind: EquipmentKind): number =>
  load === "bodyweight" ? BODYWEIGHT_TOP_REPS : TOP_REPS_BY_STEP.find(([share]) => autoStep(load, kind) / load <= share)![1];

export const kgOf = (l: Load) => (l === "bodyweight" ? 0 : l);

/**
 * The weight a session counts for: the heaviest one used for at least 2 sets, so neither a lighter last set nor one
 * lucky heavy set moves it. Without one, the last set's. While calibrating, a heavier last set is what it settled on.
 */
export function workingLoad(sets: LoadedSet[], calibrating = false): Load {
  const last = sets.at(-1)!.load;
  const repeated = sets.map((s) => s.load).filter((l, _, all) => all.filter((x) => x === l).length >= MIN_SETS_FOR_UP);
  if (repeated.length === 0) return last;
  const best = repeated.reduce((a, b) => (kgOf(b) > kgOf(a) ? b : a));
  return calibrating && kgOf(last) > kgOf(best) ? last : best;
}

/**
 * How a session went at its working weight. "strong": top reps with enough left on every set. "top": top reps, but not
 * every set says how much was left. "hard": top reps with too little left. "building": not there yet.
 */
export type Result = "strong" | "top" | "hard" | "building";

export function resultOf(sets: LoadedSet[], load: Load, kind: EquipmentKind): Result {
  const work = sets.filter((s) => s.load === load);
  const top = topReps(load, kind);
  if (work.length < MIN_SETS_FOR_UP || work.some((s) => s.reps < top)) return "building";
  if (work.some((s) => s.reps_in_reserve !== null && s.reps_in_reserve < MIN_RIR_FOR_UP)) return "hard";
  return work.every((s) => s.reps_in_reserve !== null) ? "strong" : "top";
}

/** Days when no weight goes up by itself (RULES.md "No increases"). */
export const increasesHeld = (o: { lowEnergy: boolean; back: boolean; kneeRestsThis: boolean; pregnant: boolean }): boolean =>
  o.lowEnergy || o.back || o.kneeRestsThis || o.pregnant;

export type AfterSet = {
  load: Load;
  kind: EquipmentKind;
  reps: number;
  rir: number | null;
  formBroke: boolean;
  calibrating: boolean;
  /** The weight already went up in this exercise today. */
  raised: boolean;
  /** No increases today. */
  held: boolean;
};

/** Set to set: clearly too heavy goes down a step, clearly too light goes up one (RULES.md "Set to set"). */
export function afterSet(o: AfterSet): Move {
  if (o.formBroke || o.reps < LANDING_REPS) return "down";
  const enough = o.reps >= (o.calibrating ? BOTTOM_REPS : topReps(o.load, o.kind));
  const easy = o.rir !== null && o.rir >= CALIBRATION_UP_RIR;
  // While calibrating every set may go up, except when a step is a big jump: then once is enough for one day.
  const again = o.calibrating && topReps(o.load, o.kind) === TOP_REPS;
  return enough && easy && !o.held && (again || !o.raised) ? "up" : "keep";
}

export const applyMove = (load: Load, kind: EquipmentKind, move: Move): Load =>
  move === "up" ? increase(load, kind) : move === "down" ? decrease(load, kind) : load;

/** Why the next weight is what it is. */
export type Reason = "up" | "pain" | "weak" | "once_more" | "hard" | "needs_answer" | "held" | "calibrating" | "keep";

export type NextLoadInput = {
  kind: EquipmentKind;
  /** This exercise's sets per session, newest first, starting with the session just finished. */
  history: LoadedSet[][];
  calibrating: boolean;
  painStopped: boolean;
  /** A low-energy or sore-back day says nothing about the weight, so it doesn't go down either. */
  roughDay: boolean;
  /** No increases today. */
  held: boolean;
  /** A move that isn't back-safe only goes up when reps left was answered. */
  needsAnswer: boolean;
  /** Carries and holds: the seconds to aim for. Null when the exercise counts reps. */
  seconds: number | null;
};

/** The load for next session (RULES.md "Up" and "Down"). Pain beats weak beats up; the break ease is in guide.ts. */
export function nextLoad(i: NextLoadInput): { from: Load; load: Load; reason: Reason } {
  const [now, before] = i.history as [LoadedSet[], LoadedSet[] | undefined];
  const from = workingLoad(now, i.calibrating);
  const to = (load: Load, reason: Reason) => ({ from, load, reason });
  if (i.painStopped) return to(dropBy(from, DROP_AFTER_PAIN, i.kind), "pain");
  if (i.seconds !== null) {
    const top = i.seconds + CARRY_TOP_EXTRA_S;
    const held = (sets: LoadedSet[] | undefined) => {
      const work = sets?.filter((s) => s.load === from) ?? [];
      return work.length >= MIN_SETS_FOR_UP && work.every((s) => s.reps >= top);
    };
    if (i.held) return to(from, "held");
    if (!held(now)) return to(from, i.calibrating ? "calibrating" : "keep");
    return held(before) ? to(increase(from, i.kind), "up") : to(from, "once_more");
  }
  const best = (sets: LoadedSet[]) => {
    const load = workingLoad(sets);
    return Math.max(...sets.filter((s) => s.load === load).map((s) => s.reps));
  };
  if (!i.roughDay && !i.calibrating && before && best(now) < LANDING_REPS && best(before) < LANDING_REPS)
    return to(dropBy(from, DROP_AFTER_WEAK_SESSIONS, i.kind), "weak");
  if (i.held) return to(from, "held");
  const result = resultOf(now, from, i.kind);
  if (result === "strong") return to(increase(from, i.kind), "up");
  if (result === "hard") return to(from, "hard");
  if (result === "top") {
    if (i.needsAnswer) return to(from, "needs_answer");
    const again = before !== undefined && ["strong", "top"].includes(resultOf(before, from, i.kind));
    return again ? to(increase(from, i.kind), "up") : to(from, "once_more");
  }
  return to(from, i.calibrating ? "calibrating" : "keep");
}

/**
 * FB-052: the next weight when the person says the exercise felt too easy, or null when its weight stays and it gets
 * one more set instead (RULES.md "Too easy").
 */
export function tooEasyLoad(i: Pick<NextLoadInput, "kind" | "calibrating" | "held" | "needsAnswer" | "seconds"> & { sets: LoadedSet[] }): Load | null {
  const from = workingLoad(i.sets, i.calibrating);
  if (i.held || i.seconds !== null || topReps(from, i.kind) !== TOP_REPS) return null;
  const work = i.sets.filter((s) => s.load === from);
  if (work.length < MIN_SETS_FOR_UP || work.some((s) => s.reps < BOTTOM_REPS)) return null;
  if (work.some((s) => (s.reps_in_reserve === null ? i.needsAnswer : s.reps_in_reserve < MIN_RIR_FOR_UP))) return null;
  return increase(from, i.kind);
}

export type GoalInput = { last: LoadedSet[] | null; load: Load; kind: EquipmentKind; startReps: number[]; seconds: number | null; held: boolean };
/** What to aim for per set, or one floor for every set after the weight changed. */
export type Goal = { each: number[] } | { atLeast: number };

/** RULES.md "Goal", moves with no weight to add: one more rep in the first sets still below the top. "top" when every set is there. */
export function repGoalFor({ last, load, startReps, top, held }: { last: LastSet[] | null; load: Load; startReps: number[]; top: number; held: boolean }): { each: number[] } | "top" | null {
  if (!last?.length || held || load !== workingLoad(last)) return null;
  if (startReps.every((r) => r >= top)) return "top";
  let left = GOAL_SETS;
  return { each: startReps.map((r) => (r < top && left-- > 0 ? r + 1 : Math.min(r, top))) };
}

/** Today's goal (RULES.md "Goal"). Text only: the set rows keep starting at last time's reps. Null when there is nothing to push for. */
export function goalFor({ last, load, kind, startReps, seconds, held }: GoalInput): Goal | null {
  if (!last?.length || held) return null;
  const before = workingLoad(last);
  if (load !== before) return { atLeast: seconds ?? (kgOf(load) > kgOf(before) ? LANDING_REPS : BOTTOM_REPS) };
  const top = seconds === null ? topReps(load, kind) : seconds + CARRY_TOP_EXTRA_S;
  const by = seconds === null ? 1 : CARRY_GOAL_S;
  let left = seconds === null ? GOAL_SETS : startReps.length;
  return { each: startReps.map((r) => (r < top && left-- > 0 ? Math.min(top, r + by) : Math.min(r, top))) };
}
