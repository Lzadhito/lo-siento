import { list } from "../../data/repo";
import type { ClassLog, ExerciseSetting, GymMachine, PainCheck, Profile, SetLog, Swap, WorkoutSession } from "../../data/types";
import { levelOf } from "../../domain/profile/level";
import { handStatusFrom, heavyLifts, isHeavySoreness, kneeModeOn, kneeStatus, type HandStatus, type HeavyLifts, type KneeCheck, type KneeStatus } from "../../domain/safety/safety";
import { CALIBRATION_SESSIONS } from "../../domain/constants";
import { countedTimes } from "../../domain/classes/classes";
import { findExercise, type Exercise } from "../../content";
import { weakNow } from "../../domain/session/weak";
import { areaOf, catchUp, type Area, type CatchUp, type Workout } from "../../domain/week/catchUp";
import type { EquipmentKind, Load } from "../../domain/progression/progression";
import { easedAfterBreak, type LastSet } from "../../domain/progression/guide";

export type Training = {
  sessions: WorkoutSession[];
  sets: SetLog[];
  settings: ExerciseSetting[];
  pains: PainCheck[];
  /** Today-only and permanent swaps (cp04). */
  swaps: Swap[];
  /** Household machine statuses, shared by everyone on the phone. */
  machines: GymMachine[];
  /** Classes logged as a day's workout (FB-026). */
  classes: ClassLog[];
};

export const emptyTraining: Training = { sessions: [], sets: [], settings: [], pains: [], swaps: [], machines: [], classes: [] };

export async function readTraining(profileId: string): Promise<Training> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profileId;
  const [sessions, sets, settings, pains, swaps, machines, classes] = await Promise.all([
    list("workout_sessions", mine),
    list("set_logs", mine),
    list("exercise_settings", mine),
    list("pain_checks", mine),
    list("swaps", mine),
    list("gym_machines"),
    list("class_logs", mine),
  ]);
  return { sessions, sets, settings, pains, swaps, machines, classes };
}

const byTime = <T extends { created_at: string }>(a: T, b: T) => a.created_at.localeCompare(b.created_at);

export const finishedSessions = (t: Training) =>
  t.sessions.filter((s) => s.finished_at !== null).sort((a, b) => a.finished_at!.localeCompare(b.finished_at!));

export const openSession = (t: Training) => t.sessions.find((s) => s.finished_at === null);

/** kg stored on the phone: 0 means bodyweight, null means nothing saved yet. */
export const loadFromKg = (kg: number | null): Load | null => (kg === null ? null : kg === 0 ? "bodyweight" : kg);
export const kgFromLoad = (load: Load): number => (load === "bodyweight" ? 0 : load);

export const settingFor = (t: Training, exerciseId: string) => t.settings.find((s) => s.exercise_id === exerciseId);

export const setsInSession = (t: Training, sessionId: string, exerciseId?: string) =>
  t.sets
    .filter((s) => s.session_id === sessionId && (exerciseId === undefined || s.exercise_id === exerciseId))
    .sort((a, b) => a.set_no - b.set_no);

/** Finished sessions (oldest first) that have sets for this exercise. */
function sessionsWith(t: Training, exerciseId: string) {
  return finishedSessions(t).filter((s) => t.sets.some((x) => x.session_id === s.id && x.exercise_id === exerciseId));
}

export const sessionsDoneOn = (t: Training, exerciseId: string) => sessionsWith(t, exerciseId).length;
export const isCalibratingNow = (t: Training, exerciseId: string) => sessionsDoneOn(t, exerciseId) < CALIBRATION_SESSIONS;

export function lastSetsFor(t: Training, exerciseId: string): SetLog[] | null {
  const last = sessionsWith(t, exerciseId).at(-1);
  return last ? setsInSession(t, last.id, exerciseId) : null;
}

/** Last time's sets in the shape the prefill and the guide read. */
export function lastTimeFor(t: Training, exerciseId: string): LastSet[] | null {
  return lastSetsFor(t, exerciseId)?.map((s) => ({ reps: s.reps, reps_in_reserve: s.reps_in_reserve, load: s.weight_kg === null || s.weight_kg === 0 ? "bodyweight" : s.weight_kg })) ?? null;
}

export const equipmentKind = (e: Pick<Exercise, "barbell" | "machine_id">): EquipmentKind => (e.barbell ? "barbell" : e.machine_id ? "machine" : "dumbbell");
const equipmentKindOf = (exerciseId: string): EquipmentKind => {
  const e = findExercise(exerciseId);
  return e ? equipmentKind(e) : "dumbbell";
};

/** FB-015: the muscles (movement patterns) still marked as weak. */
export function weakMusclesNow(t: Training): string[] {
  return weakNow(
    finishedSessions(t).map((s) => ({
      trained: [...new Set(t.sets.filter((x) => x.session_id === s.id && x.pattern !== null).map((x) => x.pattern!))],
      weak: s.weak_muscles ?? [],
    })),
  );
}

/** True when the last session with this exercise gave it the extra weak-muscle set. */
export function pushedLastTime(t: Training, exerciseId: string, pattern: string | null): boolean {
  const last = sessionsWith(t, exerciseId).at(-1);
  if (!last || pattern === null) return false;
  return weakMusclesNow({ ...t, sessions: t.sessions.filter((s) => s.finished_at !== null && s.finished_at < last.finished_at!) }).includes(pattern);
}

/** FB-039: how a week with too few days left changes the recommendation, as it stood at `at`. */
export function catchUpAt(t: Training, target: number, at: string): CatchUp | null {
  const gym = countedSessionRows(t).map((s): Workout => {
    const areas = t.sets.filter((x) => x.session_id === s.id).map((x) => areaOf(x.pattern));
    return { at: s.finished_at!, kind: "gym", areas: [...new Set(areas.filter((a): a is Area => a !== null))] };
  });
  const classes = t.classes.map((c): Workout => ({
    at: c.done_at,
    kind: "class",
    areas: (["upper", "legs"] as const).filter((a) => c.body_parts.includes(a) || c.body_parts.includes("full")),
  }));
  return catchUp({ counted: countedWorkouts(t), workouts: [...gym, ...classes], target, now: at });
}

/** True when the last session with this exercise gave it the extra shorter-week set. */
export function caughtUpLastTime(t: Training, target: number, exerciseId: string, pattern: string | null): boolean {
  const last = sessionsWith(t, exerciseId).at(-1);
  const area = areaOf(pattern);
  if (!last || area === null || last.variant === "short") return false;
  const check = sessionCheck(t, last);
  if (check.lowEnergy || check.back || (check.knee !== "none" && area === "legs")) return false;
  const c = catchUpAt(t, target, last.started_at);
  return c !== null && c.pick === (last.focus ?? null) && c.extra.includes(area);
}

/** Saved loads that the break rule eases, with their new value in kg. */
export function easedSettings(t: Training, now: string): { id: string; exerciseId: string; kg: number }[] {
  const days = daysSinceLastSession(t, now);
  return t.settings.flatMap((s) => {
    const load = loadFromKg(s.current_weight_kg);
    if (load === null) return [];
    const to = easedAfterBreak(load, equipmentKindOf(s.exercise_id), { daysSinceLastSession: days, savedAt: s.updated_at, now });
    return to === load ? [] : [{ id: s.id, exerciseId: s.exercise_id, kg: kgFromLoad(to) }];
  });
}

/** Best reps of each finished session for this exercise, newest first. */
export function bestRepsHistory(t: Training, exerciseId: string): number[] {
  return sessionsWith(t, exerciseId)
    .reverse()
    .map((s) => Math.max(...setsInSession(t, s.id, exerciseId).map((x) => x.reps)));
}

export function daysSinceLastSession(t: Training, now: string): number | null {
  const last = finishedSessions(t).at(-1);
  return last ? Math.floor((new Date(now).getTime() - new Date(last.finished_at!).getTime()) / 86_400_000) : null;
}

export const kneeChecks = (t: Training): (KneeCheck & { id: string })[] =>
  t.pains
    .filter((p) => p.area === "knee")
    .sort(byTime)
    .map((p) => ({ id: p.id, score: p.score, sharp: p.sharp, swelling: p.swelling, unstable: p.unstable }));

export const kneeModeNow = (t: Training) => kneeModeOn(kneeChecks(t));

/** The quick check saved with a session. The knee is compared with the knee check before it. */
export function sessionCheck(t: Training, s: WorkoutSession): { knee: KneeStatus; hand: HandStatus; back: boolean; lowEnergy: boolean } {
  const mine = t.pains.filter((p) => p.session_id === s.id);
  const checks = kneeChecks(t);
  const at = checks.findIndex((c) => mine.some((p) => p.id === c.id));
  return {
    knee: at < 0 ? "none" : kneeStatus(checks[at]!, checks[at - 1]?.score ?? null),
    hand: handStatusFrom(mine.map((p) => p.area)),
    back: mine.some((p) => p.area === "back"),
    lowEnergy: s.low_energy ?? false,
  };
}

export const heavySorenessLast = (t: Training) => isHeavySoreness(finishedSessions(t).at(-1)?.soreness ?? null);

export const hasScreening = (t: Training) => t.pains.some((p) => p.session_id === null && p.area !== BACK_SAFE);

/** FB-019: the back-safe switch is kept as a pain row with no session, next to the screening it starts from. Private, like those. */
export const BACK_SAFE = "back_safe";
/** Back-safe moves: the switch when it was ever used, otherwise "Back problems" in the first screening. */
export function backSafeNow(t: Training): boolean {
  const last = t.pains.filter((p) => p.session_id === null && (p.area === BACK_SAFE || p.area === "back")).sort(byTime).at(-1);
  return (last?.score ?? 0) > 0;
}

export const heavyLiftsNow = (t: Training, profile: Pick<Profile, "level" | "tier" | "is_pregnant_or_breastfeeding">, now: string): HeavyLifts =>
  heavyLifts({
    backSafe: backSafeNow(t),
    pregnant: profile.is_pregnant_or_breastfeeding,
    experienced: levelOf(profile).fullSetsFromStart,
    firstSession: finishedSessions(t)[0]?.finished_at ?? null,
    now,
  });

/** True when sharp pain stopped this exercise in this session. */
export const painStoppedExercise = (t: Training, sessionId: string, exerciseId: string) =>
  t.pains.some((p) => p.session_id === sessionId && p.area === `exercise:${exerciseId}`);

/** Household status of a machine; unknown when nobody has said yet. */
export const machineRow = (t: Training, machineId: string) => t.machines.find((m) => m.machine_id === machineId);
export const machineStatus = (t: Training, machineId: string) => machineRow(t, machineId)?.status ?? "unknown";

/** Active permanent swaps, newest last. */
export const permanentSwaps = (t: Training) => t.swaps.filter((s) => s.permanent).sort(byTime);

/** The exercise standing in for a program slot: today's swap first, then a permanent one. */
export function swapFor(t: Training, slot: string, sessionId: string | undefined): Swap | undefined {
  const today = sessionId ? t.swaps.filter((s) => s.session_id === sessionId && s.from_exercise === slot && !s.permanent).sort(byTime).at(-1) : undefined;
  return today ?? permanentSwaps(t).filter((s) => s.from_exercise === slot).at(-1);
}

/** What counts toward the week and the total: counted gym sessions plus classes (RULES.md "Complete week"). Times, oldest first. */
export const countedWorkouts = (t: Training): string[] =>
  countedTimes(
    countedSessionRows(t).map((s) => s.finished_at!),
    t.classes,
  );

/** RULES.md (assumption): a gym session counts once finished with at least one set of a weighted exercise. Oldest first. */
export const countedSessionRows = (t: Training): WorkoutSession[] =>
  finishedSessions(t).filter((s) => t.sets.some((x) => x.session_id === s.id && findExercise(x.exercise_id)?.kind === "load"));
