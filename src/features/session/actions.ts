import { create, softDelete, update } from "../../data/repo";
import type { PainCheck, Profile, SetLog, WorkoutSession } from "../../data/types";
import { CALIBRATION_SESSIONS } from "../../domain/constants";
import { calibrate, nextLoad, stepDown, stepUp, type EquipmentKind, type Load, type Reason } from "../../domain/progression/progression";
import type { Template } from "../../domain/session/session";
import { findExercise } from "../../content";
import { isBodyweightOnly, isTimed } from "./plan";
import {
  BACK_SAFE,
  equipmentKind,
  bestRepsHistory,
  easedSettings,
  kgFromLoad,
  loadFromKg,
  painStoppedExercise,
  readTraining,
  sessionsDoneOn,
  settingFor,
  setsInSession,
} from "./history";

export function startSession(
  profile: Profile,
  template: Template,
  lowEnergy: boolean,
  variant: "full" | "short" = "full",
  focus: string | null = null,
): Promise<WorkoutSession> {
  const now = new Date().toISOString();
  return create("workout_sessions", {
    // Only focus sessions carry the field, so A/B rows look exactly as before (FB-024).
    ...(focus ? { focus } : {}),
    profile_id: profile.id,
    template,
    variant,
    started_at: now,
    finished_at: null,
    soreness: null,
    back_note: null,
    low_energy: lowEnergy,
  });
}

/** First screening (F09): answered once, before the first session or in onboarding. A knee row counts toward knee mode. */
export async function saveScreening(profile: Profile, old: { back: boolean; knee: boolean }): Promise<void> {
  await savePain(profile, null, "screening", {});
  if (old.back) await savePain(profile, null, "back", { score: 3 });
  if (old.knee) await savePain(profile, null, "knee", { score: 2 });
}

/** FB-019: the back-safe switch. Each change is a new row, so the latest one counts. */
export const saveBackSafe = (profile: Profile, on: boolean) => savePain(profile, null, BACK_SAFE, { score: on ? 3 : 0 });

export function savePain(
  profile: Profile,
  sessionId: string | null,
  area: string,
  v: Partial<Pick<PainCheck, "score" | "sharp" | "swelling" | "unstable">> = {},
): Promise<PainCheck> {
  return create("pain_checks", {
    profile_id: profile.id,
    session_id: sessionId,
    area,
    score: v.score ?? 0,
    sharp: v.sharp ?? false,
    swelling: v.swelling ?? false,
    unstable: v.unstable ?? false,
  });
}

/** Sharp pain on an exercise: stop it. The next session's load goes down 20% (RULES.md). */
export const stopExerciseForPain = (profile: Profile, sessionId: string, exerciseId: string) =>
  savePain(profile, sessionId, `exercise:${exerciseId}`, { score: 5, sharp: true });

export function logSet(
  profile: Profile,
  sessionId: string,
  exerciseId: string,
  pattern: string | null,
  setNo: number,
  load: Load,
  reps: number,
  rir: number | null,
): Promise<SetLog> {
  return create("set_logs", {
    profile_id: profile.id,
    session_id: sessionId,
    exercise_id: exerciseId,
    pattern,
    set_no: setNo,
    weight_kg: load === "bodyweight" ? null : load,
    reps,
    reps_in_reserve: rir,
  });
}

/** FB-041: corrects a set that was already checked off. Reps left stays as it was answered. */
export const editSet = (setId: string, load: Load, reps: number): Promise<SetLog> =>
  update("set_logs", setId, { weight_kg: load === "bodyweight" ? null : load, reps });

/** Saves the person's current load for an exercise (0 kg means bodyweight). */
export async function saveLoad(profile: Profile, exerciseId: string, load: Load, calibrated: boolean): Promise<void> {
  const t = await readTraining(profile.id);
  const existing = settingFor(t, exerciseId);
  const values = { current_weight_kg: kgFromLoad(load), calibrated };
  if (existing) await update("exercise_settings", existing.id, values);
  else await create("exercise_settings", { profile_id: profile.id, exercise_id: exerciseId, seat_note: null, photo_path: null, ...values });
}

export async function saveSeatNote(profile: Profile, exerciseId: string, note: string): Promise<void> {
  const t = await readTraining(profile.id);
  const existing = settingFor(t, exerciseId);
  if (existing) await update("exercise_settings", existing.id, { seat_note: note || null });
  else await create("exercise_settings", { profile_id: profile.id, exercise_id: exerciseId, current_weight_kg: null, calibrated: false, seat_note: note || null, photo_path: null });
}

type Set1 = { reps: number; rir: number | null; formBroke: boolean };

/** The load after a calibration set 1: one step up, one step down, or the same. */
export function loadAfterSet1(exerciseId: string, load: Load, kind: EquipmentKind, set1: Set1): Load {
  if (isBodyweightOnly(exerciseId)) return load;
  const move = calibrate({ reps: set1.reps, reps_in_reserve: set1.rir, formBroke: set1.formBroke });
  return move === "up" ? stepUp(load, kind) : move === "down" ? stepDown(load, kind) : load;
}

/** During calibration, set 1 tells us whether the guess was right (RULES.md "Calibration"). */
export async function calibrateAfterSet1(
  profile: Profile,
  exerciseId: string,
  load: Load,
  kind: EquipmentKind,
  set1: Set1,
): Promise<Load> {
  const next = loadAfterSet1(exerciseId, load, kind, set1);
  if (next !== load) await saveLoad(profile, exerciseId, next, false);
  return next;
}

export type LoadChange = { exerciseId: string; name: string; from: Load; to: Load; reason: Reason; calibrating: boolean; automatic: boolean };

/**
 * Finishes the session: next loads from what was logged, then marks it finished.
 * Calibration sessions keep the load that set 1 settled on.
 */
export async function finishSession(profile: Profile, sessionId: string, soreness: number | null, weakMuscles: string[] = []): Promise<LoadChange[]> {
  const now = new Date().toISOString();
  const t = await readTraining(profile.id);
  const session = t.sessions.find((s) => s.id === sessionId);
  const changes: LoadChange[] = [];
  const done = [...new Set(t.sets.filter((s) => s.session_id === sessionId).map((s) => s.exercise_id))];
  // A sore-back day is not a day to add weight (RULES.md "Back").
  const soreBack = t.pains.some((p) => p.session_id === sessionId && p.area === "back");

  for (const id of done) {
    const ex = findExercise(id);
    if (!ex || ex.kind !== "load") continue;
    const sets = setsInSession(t, sessionId, id);
    const used = sets.at(-1)!.weight_kg === null ? "bodyweight" : sets.at(-1)!.weight_kg!;
    const calibrating = sessionsDoneOn(t, id) < CALIBRATION_SESSIONS;
    const doneAfter = sessionsDoneOn(t, id) + 1;
    let to: Load = used;
    let reason: Reason = "keep";
    if (!calibrating && !isBodyweightOnly(id) && !isTimed(ex) && !session?.low_energy && !soreBack) {
      const r = nextLoad({
        current: used,
        kind: equipmentKind(ex),
        sets: sets.map((s) => ({ reps: s.reps, reps_in_reserve: s.reps_in_reserve })),
        recentBestReps: [Math.max(...sets.map((s) => s.reps)), ...bestRepsHistory(t, id)],
        painStopped: painStoppedExercise(t, sessionId, id),
      });
      to = r.load;
      reason = r.reason;
    }
    await saveLoad(profile, id, to, doneAfter >= CALIBRATION_SESSIONS);
    changes.push({ exerciseId: id, name: ex.name, from: used, to, reason, calibrating, automatic: !isBodyweightOnly(id) && !isTimed(ex) });
  }
  // Every weighted exercise is listed, so "Next time" also says what stayed (FB-017).
  await update("workout_sessions", sessionId, { finished_at: now, soreness, ...(weakMuscles.length ? { weak_muscles: weakMuscles } : {}) });
  return changes;
}

/** First session after a long break: ease every stale saved load once, so the person can still change it (FB-017). */
export async function easeAfterBreak(profile: Profile, now: string): Promise<void> {
  for (const e of easedSettings(await readTraining(profile.id), now)) await update("exercise_settings", e.id, { current_weight_kg: e.kg });
}

/** Ends a session with no load work done: nothing is kept, and nothing is counted. */
export const dropSession = (sessionId: string) => softDelete("workout_sessions", sessionId);

export { loadFromKg };
