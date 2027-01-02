import { create, softDelete, update } from "../../data/repo";
import { trackEvent } from "../../app/analytics";
import type { PainCheck, Profile, SetLog, WorkoutSession } from "../../data/types";
import { CALIBRATION_SESSIONS } from "../../domain/constants";
import { easedAfterBreak } from "../../domain/progression/guide";
import { increasesHeld, kgOf, nextLoad, tooEasyLoad, workingLoad, type Load, type Reason } from "../../domain/progression/progression";
import type { Template } from "../../domain/session/session";
import { findExercise, type Exercise } from "../../content";
import { newLevels } from "../progress/strength";
import { automaticLoad, easingIn, targetFor } from "./plan";
import { isLegExercise } from "../../domain/safety/safety";
import {
  type Training,
  daysSinceLastSession,
  equipmentKind,
  finishedSessions,
  easedSettings,
  kgFromLoad,
  kneeModeNow,
  loadedSets,
  loadFromKg,
  painStoppedExercise,
  readTraining,
  sessionCheck,
  sessionsDoneOn,
  setHistory,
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

/** FB-042: corrects a set that was already checked off. Reps left stays as it was answered. */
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

export type LoadChange = {
  exerciseId: string;
  name: string;
  from: Load;
  to: Load;
  reason: Reason;
  automatic: boolean;
  /** FB-052: what "too easy" does: a new weight, or one more set. Null when it isn't asked (pain, or a weight going down) or adds nothing (already going up). */
  ifTooEasy: { load: Load } | "set" | null;
  /** FB-052: on the "too easy" list. */
  askTooEasy: boolean;
};

/** The next load for one exercise from what a session logged. `t` must hold that session as not finished yet. */
function loadAfterSession(profile: Profile, t: Training, session: WorkoutSession | undefined, sessionId: string, ex: Exercise, now: string) {
  const check = session ? sessionCheck(t, session) : null;
  const sets = loadedSets(setsInSession(t, sessionId, ex.id));
  const before = sessionsDoneOn(t, ex.id);
  const automatic = automaticLoad(ex, workingLoad(sets));
  const painStopped = painStoppedExercise(t, sessionId, ex.id);
  const rules = {
    kind: equipmentKind(ex),
    calibrating: before < CALIBRATION_SESSIONS,
    held: easingIn(session?.focus, t, session?.started_at ?? now) || increasesHeld({ lowEnergy: check?.lowEnergy ?? false, back: check?.back ?? false, kneeRestsThis: kneeModeNow(t) && isLegExercise(ex.pattern), pregnant: profile.is_pregnant_or_breastfeeding }),
    needsAnswer: ex.heavy_back === true,
    seconds: targetFor(ex.id)?.seconds ?? null,
  };
  const next = automatic
    ? nextLoad({ ...rules, history: [sets, ...setHistory(t, ex.id)], painStopped, roughDay: !!check && (check.lowEnergy || check.back) })
    : { from: workingLoad(sets), load: workingLoad(sets), reason: "keep" as const };
  return { next, automatic, painStopped, rules, sets, calibrated: before + 1 >= CALIBRATION_SESSIONS };
}

/**
 * Finishes the session: next loads from what was logged, then marks it finished.
 */
export async function finishSession(profile: Profile, sessionId: string, soreness: number | null, weakMuscles: string[] = []): Promise<LoadChange[]> {
  trackEvent("session_finished");
  const now = new Date().toISOString();
  const t = await readTraining(profile.id);
  const session = t.sessions.find((s) => s.id === sessionId);
  const changes: LoadChange[] = [];
  const done = [...new Set(t.sets.filter((s) => s.session_id === sessionId).sort((a, b) => a.created_at.localeCompare(b.created_at)).map((s) => s.exercise_id))];

  for (const id of done) {
    const ex = findExercise(id);
    if (!ex || ex.kind !== "load") continue;
    const { next, automatic, painStopped, rules, sets, calibrated } = loadAfterSession(profile, t, session, sessionId, ex, now);
    await saveLoad(profile, id, next.load, calibrated);
    const askTooEasy = !painStopped && kgOf(next.load) >= kgOf(next.from);
    const easier = automatic ? tooEasyLoad({ ...rules, sets }) : null;
    const ifTooEasy = !askTooEasy || next.load !== next.from ? null : easier === null ? ("set" as const) : { load: easier };
    changes.push({ exerciseId: id, name: ex.name, from: next.from, to: next.load, reason: next.reason, automatic, ifTooEasy, askTooEasy });
  }
  // Every weighted exercise is listed, so "Next time" also says what stayed (FB-017).
  await update("workout_sessions", sessionId, { finished_at: now, soreness, ...(weakMuscles.length ? { weak_muscles: weakMuscles } : {}) });
  // FB-083: read again, because strength counts only finished sessions.
  const levels = newLevels(await readTraining(profile.id), sessionId).map((g) => ({ group: g.id, level: g.best.now.level, kg: g.best.now.set.kg, reps: g.best.now.set.reps }));
  if (levels.length) await update("workout_sessions", sessionId, { level_ups: levels });
  return changes;
}

/** FB-080: how the workout felt, answered after it is saved. */
export const saveFeel = (sessionId: string, feel: Partial<Pick<WorkoutSession, "soreness" | "weak_muscles">>) => update("workout_sessions", sessionId, feel);

/** FB-052: marks an exercise as too easy, or takes it back. The next weight follows; an extra set is read from the mark. */
export async function markTooEasy(profile: Profile, sessionId: string, all: readonly string[], change: LoadChange, on: boolean): Promise<void> {
  await update("workout_sessions", sessionId, { too_easy: [...all] });
  if (!change.ifTooEasy || change.ifTooEasy === "set") return;
  const setting = settingFor(await readTraining(profile.id), change.exerciseId);
  if (setting) await update("exercise_settings", setting.id, { current_weight_kg: kgFromLoad(on ? change.ifTooEasy.load : change.to) });
}

/** FB-052: the body part to open Today with next time, or null to take it back. */
export const pickNext = (sessionId: string, focus: string | null) => update("workout_sessions", sessionId, { next_focus: focus });

/** First session after a long break: ease every stale saved load once, so the person can still change it (FB-017). */
export async function easeAfterBreak(profile: Profile, now: string): Promise<void> {
  for (const e of easedSettings(await readTraining(profile.id), now)) await update("exercise_settings", e.id, { current_weight_kg: e.kg });
}

/** FB-095: takes a finished workout back to open, so it can be logged on. The session's saved loads are set again when it is finished. */
export const reopenSession = (sessionId: string) => update("workout_sessions", sessionId, { finished_at: null });

/** FB-108: what the finished sessions say the next load should be. Null with no finished session left for the exercise. */
function savedLoadFrom(profile: Profile, t: Training, ex: Exercise, now: string): { load: Load; calibrated: boolean } | null {
  const last = finishedSessions(t).findLast((s) => t.sets.some((x) => x.session_id === s.id && x.exercise_id === ex.id));
  if (!last) return null;
  const view = { ...t, sessions: t.sessions.map((s) => (s.id === last.id ? { ...s, finished_at: null } : s)) };
  const { next, rules, sets, automatic, calibrated } = loadAfterSession(profile, view, last, last.id, ex, now);
  const easier = automatic && next.load === next.from && last.too_easy?.includes(ex.id) ? tooEasyLoad({ ...rules, sets }) : null;
  // A correction to an old workout must not undo the easing after a break (RULES.md).
  const load = easedAfterBreak(easier ?? next.load, rules.kind, { daysSinceLastSession: daysSinceLastSession(t, now), savedAt: last.finished_at!, now });
  return { load, calibrated };
}

/**
 * FB-108: changes a finished workout. Where the change alters what the finished sessions say about an exercise's next
 * load, the saved load follows; otherwise it is left alone, so a weight set by hand stays.
 */
async function changeFinished(profile: Profile, sessionId: string, change: () => Promise<unknown>): Promise<void> {
  const now = new Date().toISOString();
  const before = await readTraining(profile.id);
  const ids = [...new Set(before.sets.filter((s) => s.session_id === sessionId).map((s) => s.exercise_id))];
  await change();
  const after = await readTraining(profile.id);
  for (const id of ids) {
    const ex = findExercise(id);
    if (!ex || ex.kind !== "load") continue;
    const was = savedLoadFrom(profile, before, ex, now);
    const is = savedLoadFrom(profile, after, ex, now);
    if (was?.load === is?.load) continue;
    if (is) await saveLoad(profile, id, is.load, is.calibrated);
    else {
      const setting = settingFor(after, id);
      if (setting) await update("exercise_settings", setting.id, { current_weight_kg: null, calibrated: false });
    }
  }
  if (!after.sessions.some((s) => s.id === sessionId)) return;
  const levels = newLevels(after, sessionId).map((g) => ({ group: g.id, level: g.best.now.level }));
  const had = after.sessions.find((s) => s.id === sessionId)!.level_ups ?? [];
  if (JSON.stringify(levels) !== JSON.stringify(had)) await update("workout_sessions", sessionId, { level_ups: levels });
}

export const correctFinishedSet = (profile: Profile, set: SetLog, load: Load, reps: number) =>
  changeFinished(profile, set.session_id, () => editSet(set.id, load, reps));

/** FB-108: a forgotten set, as a copy of the last one of that exercise. Reps left stays unanswered, so it never raises a weight by itself. */
export const addFinishedSet = (profile: Profile, last: SetLog) =>
  changeFinished(profile, last.session_id, () => logSet(profile, last.session_id, last.exercise_id, last.pattern, last.set_no + 1, loadFromKg(last.weight_kg) ?? "bodyweight", last.reps, null));

/** FB-108: removes one set and closes the gap in the numbering. */
export const removeFinishedSet = (profile: Profile, set: SetLog) =>
  changeFinished(profile, set.session_id, async () => {
    const t = await readTraining(profile.id);
    await softDelete("set_logs", set.id);
    for (const s of setsInSession(t, set.session_id, set.exercise_id)) if (s.set_no > set.set_no) await update("set_logs", s.id, { set_no: s.set_no - 1 });
  });

/** FB-108: removes a finished workout and its sets. Its pain checks stay: they still count for knee and back care. */
export const removeWorkout = (profile: Profile, sessionId: string) =>
  changeFinished(profile, sessionId, async () => {
    const t = await readTraining(profile.id);
    for (const s of setsInSession(t, sessionId)) await softDelete("set_logs", s.id);
    await softDelete("workout_sessions", sessionId);
  });

/** Ends a session with no load work done: nothing is kept, and nothing is counted. */
export const dropSession = (sessionId: string) => softDelete("workout_sessions", sessionId);

/**
 * FB-101: cancels the workout in progress. Its sets and pain checks go with it, so nothing is counted or shared.
 * Loads changed by the person during the workout stay as they are.
 */
export async function cancelWorkout(t: Training, sessionId: string): Promise<void> {
  for (const s of t.sets.filter((x) => x.session_id === sessionId)) await softDelete("set_logs", s.id);
  for (const p of t.pains.filter((x) => x.session_id === sessionId)) await softDelete("pain_checks", p.id);
  await softDelete("workout_sessions", sessionId);
}

export { loadFromKg };
