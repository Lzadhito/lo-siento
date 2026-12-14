import { list } from "../../data/repo";
import type { ExerciseSetting, PainCheck, SetLog, WorkoutSession } from "../../data/types";
import { isHeavySoreness, kneeModeOn, type KneeCheck } from "../../domain/safety/safety";
import { CALIBRATION_SESSIONS } from "../../domain/constants";
import type { Load } from "../../domain/progression/progression";

export type Training = {
  sessions: WorkoutSession[];
  sets: SetLog[];
  settings: ExerciseSetting[];
  pains: PainCheck[];
};

export const emptyTraining: Training = { sessions: [], sets: [], settings: [], pains: [] };

export async function readTraining(profileId: string): Promise<Training> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profileId;
  const [sessions, sets, settings, pains] = await Promise.all([
    list("workout_sessions", mine),
    list("set_logs", mine),
    list("exercise_settings", mine),
    list("pain_checks", mine),
  ]);
  return { sessions, sets, settings, pains };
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

export const heavySorenessLast = (t: Training) => isHeavySoreness(finishedSessions(t).at(-1)?.soreness ?? null);

export const hasScreening = (t: Training) => t.pains.some((p) => p.session_id === null);

/** True when sharp pain stopped this exercise in this session. */
export const painStoppedExercise = (t: Training, sessionId: string, exerciseId: string) =>
  t.pains.some((p) => p.session_id === sessionId && p.area === `exercise:${exerciseId}`);
