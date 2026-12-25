import {
  BREAK_DAYS,
  CALIBRATION_KEEP_MAX_RIR,
  CALIBRATION_MIN_REPS,
  CALIBRATION_SESSIONS,
  CALIBRATION_UP_RIR,
  DROP_AFTER_BREAK,
  DROP_AFTER_PAIN,
  DROP_AFTER_WEAK_SESSIONS,
  BOTTOM_REPS,
  FIRST_DUMBBELL_KG,
  LOAD_MAX_KG,
  STEP_KG,
} from "../constants";
import { readyToStepUp, type SetResult } from "../session/session";

/** "bodyweight" means no added load. */
export type Load = number | "bodyweight";
export type EquipmentKind = "machine" | "dumbbell";

export type CalibrationInput = { reps: number; reps_in_reserve: number | null; formBroke: boolean };
export type Move = "up" | "keep" | "down";

/** True while the exercise is still being calibrated (first 2 sessions, replacements included). */
export const isCalibrating = (sessionsDoneOnThisExercise: number): boolean =>
  sessionsDoneOnThisExercise < CALIBRATION_SESSIONS;

/** After set 1 of a calibration session (RULES.md "Calibration"). */
export function calibrate(set1: CalibrationInput): Move {
  if (set1.formBroke || set1.reps < CALIBRATION_MIN_REPS) return "down";
  const rir = set1.reps_in_reserve;
  if (rir !== null && rir >= CALIBRATION_UP_RIR) return "up";
  if (rir !== null && rir <= CALIBRATION_KEEP_MAX_RIR) return "keep";
  return "keep";
}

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
  if (kg === 0) return kind === "dumbbell" ? "bodyweight" : null;
  return kg;
}

export function stepUp(load: Load, kind: EquipmentKind): Load {
  if (load === "bodyweight") return kind === "dumbbell" ? FIRST_DUMBBELL_KG : "bodyweight";
  return roundKg(load + STEP_KG[kind]);
}

export function stepDown(load: Load, kind: EquipmentKind): Load {
  if (load === "bodyweight") return "bodyweight";
  const next = roundKg(load - STEP_KG[kind]);
  return next <= 0 ? (kind === "dumbbell" ? "bodyweight" : load) : next;
}

/** Cut a load by a fraction and round to the equipment's step so it can be set on the machine. */
export function dropBy(load: Load, fraction: number, kind: EquipmentKind): Load {
  if (load === "bodyweight") return "bodyweight";
  const step = STEP_KG[kind];
  const rounded = Math.round((load * (1 - fraction)) / step) * step;
  if (rounded >= load) return stepDown(load, kind);
  return rounded <= 0 ? (kind === "dumbbell" ? "bodyweight" : step) : rounded;
}

export type Reason = "up" | "pain" | "weak" | "break" | "keep";

export type NextLoadInput = {
  current: Load;
  kind: EquipmentKind;
  /** Sets of the session just finished for this exercise. */
  sets: SetResult[];
  /** Best reps of each of the previous sessions, newest first, including the one just finished. */
  recentBestReps: number[];
  painStopped: boolean;
  /** Days since the session before this one, null when there was none. */
  daysSincePrevious: number | null;
};

/** The load for next session (RULES.md "Up" and "Down"). Pain beats break beats weak beats up. */
export function nextLoad(i: NextLoadInput): { load: Load; reason: Reason } {
  if (i.painStopped) return { load: dropBy(i.current, DROP_AFTER_PAIN, i.kind), reason: "pain" };
  if (i.daysSincePrevious !== null && i.daysSincePrevious > BREAK_DAYS)
    return { load: dropBy(i.current, DROP_AFTER_BREAK, i.kind), reason: "break" };
  const lastTwo = i.recentBestReps.slice(0, 2);
  if (lastTwo.length === 2 && lastTwo.every((r) => r < BOTTOM_REPS))
    return { load: dropBy(i.current, DROP_AFTER_WEAK_SESSIONS, i.kind), reason: "weak" };
  if (readyToStepUp(i.sets)) return { load: stepUp(i.current, i.kind), reason: "up" };
  return { load: i.current, reason: "keep" };
}
