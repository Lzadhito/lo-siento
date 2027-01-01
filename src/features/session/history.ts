import { list } from "../../data/repo";
import type { ClassLog, ExerciseSetting, GymMachine, PainCheck, SetLog, Swap, WorkoutSession } from "../../data/types";
import { handStatusFrom, isHeavySoreness, kneeModeOn, kneeStatus, type HandStatus, type KneeCheck, type KneeStatus } from "../../domain/safety/safety";
import { CALIBRATION_SESSIONS } from "../../domain/constants";
import { countedTimes } from "../../domain/classes/classes";
import { findExercise, findMove, packageOf, type Exercise } from "../../content";
import { countedWalks } from "../../domain/walk/walk";
import { localDate } from "../../domain/week/week";
import { weakNow } from "../../domain/session/weak";
import { areaOf, catchUp, type Area, type CatchUp, type Workout } from "../../domain/week/catchUp";
import { workingLoad, type EquipmentKind, type Load } from "../../domain/progression/progression";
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
  /** Walks and other easy cardio (FB-048): same table, but they never rest or train a muscle. */
  walks: ClassLog[];
};

export const emptyTraining: Training = { sessions: [], sets: [], settings: [], pains: [], swaps: [], machines: [], classes: [], walks: [] };

export async function readTraining(profileId: string): Promise<Training> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profileId;
  const [sessions, sets, settings, pains, swaps, machines, logs] = await Promise.all([
    list("workout_sessions", mine),
    list("set_logs", mine),
    list("exercise_settings", mine),
    list("pain_checks", mine),
    list("swaps", mine),
    list("gym_machines"),
    list("class_logs", mine),
  ]);
  return { sessions, sets, settings, pains, swaps, machines, ...splitClassLogs(logs) };
}

/** Classes and walks share a table; only the kind tells them apart. */
export const splitClassLogs = (logs: ClassLog[]) => ({ classes: logs.filter((c) => !findMove(c.class_type)), walks: logs.filter((c) => findMove(c.class_type)) });

const byTime = <T extends { created_at: string }>(a: T, b: T) => a.created_at.localeCompare(b.created_at);

export const finishedSessions = (t: Training) =>
  t.sessions.filter((s) => s.finished_at !== null).sort((a, b) => a.finished_at!.localeCompare(b.finished_at!));

export const openSession = (t: Training) => t.sessions.find((s) => s.finished_at === null);
/** FB-095: a finished workout can be reopened only when no other workout is open. */
export const canReopen = (t: Training, sessionId: string) => !t.sessions.some((s) => s.finished_at === null && s.id !== sessionId);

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

/** Logged sets in the shape the load rules read. */
export const loadedSets = (sets: SetLog[]): LastSet[] =>
  sets.map((s) => ({ reps: s.reps, reps_in_reserve: s.reps_in_reserve, load: loadFromKg(s.weight_kg) ?? "bodyweight" }));

/** This exercise's sets in each finished session, newest first. */
export const setHistory = (t: Training, exerciseId: string): LastSet[][] =>
  sessionsWith(t, exerciseId)
    .reverse()
    .map((s) => loadedSets(setsInSession(t, s.id, exerciseId)));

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

/** FB-052: marked too easy last time with the weight left as it was, so it gets one more set. */
export function tooEasyLastTime(t: Training, exerciseId: string, load: Load): boolean {
  const done = sessionsWith(t, exerciseId);
  const last = done.at(-1);
  if (!last?.too_easy?.includes(exerciseId)) return false;
  return workingLoad(loadedSets(setsInSession(t, last.id, exerciseId)), done.length <= CALIBRATION_SESSIONS) === load;
}

/** True when the last session with this exercise had that extra set, so it doesn't come back. */
export const tooEasyBefore = (t: Training, exerciseId: string): boolean => sessionsWith(t, exerciseId).at(-2)?.too_easy?.includes(exerciseId) ?? false;

/** FB-052: the body part picked after the last finished session. */
export const pickedNext = (t: Training): string | null => finishedSessions(t).at(-1)?.next_focus ?? null;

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

/** How the shorter week sees a session: a package session is full body, like A and B (null). */
export const weekPickOf = (focus: string | null | undefined): string | null => (focus && !packageOf(focus) ? focus : null);

/** True when the last session with this exercise gave it the extra shorter-week set. */
export function caughtUpLastTime(t: Training, target: number, exerciseId: string, pattern: string | null): boolean {
  const last = sessionsWith(t, exerciseId).at(-1);
  const area = areaOf(pattern);
  if (!last || area === null || last.variant === "short") return false;
  const check = sessionCheck(t, last);
  if (check.lowEnergy || check.back || (check.knee !== "none" && area === "legs")) return false;
  const c = catchUpAt(t, target, last.started_at);
  return c !== null && c.pick === weekPickOf(last.focus) && c.extra.includes(area);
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

/** "back_safe" rows come from a switch that was in Settings for a short while (FB-019); they are not a screening. */
export const hasScreening = (t: Training) => t.pains.some((p) => p.session_id === null && p.area !== "back_safe");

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

/**
 * FB-073: when any of these exercises last had its turn: done, or swapped for another one that day. Finished sessions
 * only, so an open session keeps its mix.
 */
export function lastTurn(t: Training, exerciseIds: readonly string[]): string | null {
  const last = finishedSessions(t).findLast(
    (s) =>
      t.sets.some((x) => x.session_id === s.id && exerciseIds.includes(x.exercise_id)) ||
      t.swaps.some((x) => x.session_id === s.id && exerciseIds.includes(x.from_exercise)),
  );
  return last?.finished_at ?? null;
}

/** FB-073: when this muscle (movement pattern) was last trained. */
export const lastTrained = (t: Training, pattern: string): string | null =>
  finishedSessions(t).findLast((s) => t.sets.some((x) => x.session_id === s.id && x.pattern === pattern))?.finished_at ?? null;

/** Walks that count as a workout: 15 minutes in a day that has no gym session or class (RULES.md "Walks"). */
export const countedWalkRows = (t: Training): ClassLog[] =>
  countedWalks(t.walks, new Set([...countedSessionRows(t).map((s) => localDate(s.finished_at!)), ...t.classes.map((c) => c.done_on)]));

/** What counts toward the week and the total: counted gym sessions, classes and walks (RULES.md "Complete week"). Times, oldest first. */
export const countedWorkouts = (t: Training): string[] =>
  countedTimes(
    countedSessionRows(t).map((s) => s.finished_at!),
    [...t.classes, ...countedWalkRows(t)],
  );

/** RULES.md (assumption): a gym session counts once finished with at least one set of a weighted exercise. Oldest first. */
export const countedSessionRows = (t: Training): WorkoutSession[] =>
  finishedSessions(t).filter((s) => t.sets.some((x) => x.session_id === s.id && findExercise(x.exercise_id)?.kind === "load"));
