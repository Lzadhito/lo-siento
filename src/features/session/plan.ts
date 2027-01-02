import { customDays, packageSessionIds } from "../../content/custom";
import { shieldFor } from "../../content/shields";
import { allExercises, customPackage, exercises, findExercise, findFocus, findPackage, focusSessions, machines, packageOf, packages, programs, replacements, sessionOrder, slotVariants, type Exercise, type StartLoad, type Target } from "../../content";
import type { Profile } from "../../data/types";
import { baseSets, daysBetween } from "../../domain/week/week";
import { allowedToday, isRuledOut, restFor, setsForToday, isLegExercise, type Avoid, type HandStatus, type KneeStatus } from "../../domain/safety/safety";
import { glutePick, muscleRound, nextInPackage, nextTemplate, shortItems, warmupChoices, type Template } from "../../domain/session/session";
import { waitedLongest } from "../../domain/session/variety";
import { pushToday } from "../../domain/session/weak";
import { BREAK_DAYS, EASE_IN_REPS, KNEE_SQUAT_ID, KNEE_WARMUP_ID, SHORT_LOAD_EXERCISES, SHORT_WARMUP_MINUTES } from "../../domain/constants";
import { levelOf } from "../../domain/profile/level";
import { goalFor, increasesHeld, isCalibrating, repGoalFor, topReps, type EquipmentKind, type Goal, type Load } from "../../domain/progression/progression";
import { prefill, type LastSet } from "../../domain/progression/guide";
import { areaOf, type CatchUp } from "../../domain/week/catchUp";
import { coreChoices, pickedCore, type CoreChoice } from "./core";
import {
  catchUpAt,
  caughtUpLastTime,
  finishedSessions,
  easedSettings,
  equipmentKind,
  heavySorenessLast,
  kneeModeNow,
  lastSetsFor,
  lastTurn,
  loadFromKg,
  machineRow,
  machineStatus,
  permanentSwaps,
  pushedLastTime,
  sessionsDoneOn,
  setHistory,
  settingFor,
  swapFor,
  tooEasyBefore,
  tooEasyLastTime,
  weekPickOf,
  weakMusclesNow,
  type Training,
} from "./history";

export type PlanItem = {
  exercise: Exercise;
  machineName: string | null;
  target: Target;
  sets: number;
  /** FB-016: the reps (seconds for a carry) each set starts at. */
  startReps: number[];
  /** FB-017: last time's sets. */
  last: LastSet[] | null;
  /** FB-045: what to aim for today, or null when there is nothing to push for. */
  goal: Goal | null;
  /** FB-093: how to make a move with no weight to add harder, once its reps are at the top. */
  nextStep: string | null;
  /** FB-045: the reps that move the weight up. */
  top: number;
  /** FB-045: the weight doesn't go up by itself today. */
  held: boolean;
  /** FB-045: the app moves this weight by itself. */
  automatic: boolean;
  load: Load;
  kind: EquipmentKind;
  /** The glute slot: the hip thrust is on offer. */
  offerThrust: boolean;
  /** FB-015: gets an extra set today because its muscle was marked weak. */
  pushed: boolean;
  /** FB-039: gets an extra set because the week has fewer days than workouts left. */
  extra: boolean;
  /** Skipped today: a leg exercise with knee pain, or a gripping one with a hurt hand. */
  skipped: boolean;
  /** The program exercise this slot belongs to (swaps are stored against it). */
  slot: string;
  /** Set when a swap (today or permanent) replaced the program exercise. */
  swappedFrom: string | null;
  /** The machine wasn't found last time: "Try finding it again" (PRD_DETAIL F07). */
  retryMachine: boolean;
};

export type Today = {
  /** The recommended A or B. A focus session keeps it too, but doesn't move the rotation. */
  template: Template;
  /** FB-024: the ready-made focus session, or null for the recommended A or B. */
  focus: { id: string; name: string } | null;
  /** In a package's first weeks: lighter, longer sets and no weight goes up by itself. */
  easing: boolean;
  /** FB-039: the shorter-week change this session follows, or null. */
  catchUp: CatchUp | null;
  /** ±30-minute version: short warm-up, first 3 weighted exercises, no cardio (RULES.md, assumption). */
  short: boolean;
  warmupMinutes: number;
  sets: number;
  kneeMode: boolean;
  /** The knee check rests the legs today: no squat or leg curl, not even through a swap. */
  restLegs: boolean;
  /** Quick check: a hurt hand. Gripping exercises give way to a hands-free stand-in or are skipped. */
  hand: HandStatus;
  /** Moves that aren't back-safe are off for this person (RULES.md "Barbell"). */
  noHeavy: boolean;
  /** Quick check: a sore back. Exercises that load the spine give way to a supported stand-in or are skipped. */
  back: boolean;
  warmup: { recommended: string; options: { id: string; name: string; tip: string | null }[] };
  /** FB-064: the core bundle for this session, and every bundle that fits today (the current one too). */
  core: CoreChoice & { rounds: number; choices: CoreChoice[] };
  items: PlanItem[];
  cardio: { exercise: Exercise; minutes: { min: number; max: number } };
  cooldown: Exercise[];
};

const exercise = (id: string) => {
  const e = findExercise(id);
  if (!e) throw new Error(`unknown exercise ${id}`);
  return e;
};

const pickChoice = <T,>(v: T | { recommended: T }): T =>
  typeof v === "object" && v !== null && "recommended" in v ? (v as { recommended: T }).recommended : (v as T);

/** Bodyweight only: the bridge moves on to the hip thrust, the bar row gets harder with a lower bar, the rest with more time or reps. */
const BODYWEIGHT_ONLY = new Set(["glute_bridge", "bar_row", "dead_bug", "dead_hang", "plank", "hanging_knee_raise", "ab_wheel", "assisted_pullup_machine", "pushup", "pike_pushup", "bench_dip", "negative_pullup"]);
/** Carries and holds count seconds: they add time first, then weight (FB-045). */
export const isTimed = (e: Exercise) => (targetFor(e.id)?.seconds ?? null) !== null;
/** Core moves and hangs have no kg field (FB-040). The bridge and the bar row do take a weight (FB-050). */
// The assisted pull-up's weight helps, so the app's "more is harder" rules must not touch it.
const NO_KG = new Set(["assisted_pullup_machine", "dead_bug", "dead_hang", "plank", "hanging_knee_raise", "ab_wheel", "pushup", "pike_pushup", "bench_dip", "negative_pullup"]);
export const takesKg = (id: string) => !NO_KG.has(id);
export const isBodyweightOnly = (id: string) => BODYWEIGHT_ONLY.has(id);
/** Done without weight. The app never adds the first kilos to these by itself; a weight set by hand does continue. */
const NO_ADDED_WEIGHT = new Set(["incline_pushup", "band_pulldown", "ball_leg_curl", "standing_calf_raise", "single_leg_calf_raise", "standing_leg_raise", "band_hip_adduction", "tibialis_raise", "seated_toe_raise", "floor_get_up", "band_side_walk"]);
/** How a move with no weight to add gets harder, said once every set reaches the top of its reps (FB-093). */
const NEXT_STEP: Record<string, string> = {
  incline_pushup: "Use a lower bench",
  pushup: "Lower for 3 seconds",
  pike_pushup: "Walk your feet closer to your hands",
  bench_dip: "Straighten your legs more",
  negative_pullup: "Lower for 5 seconds, then try one pull-up",
  bar_row: "Set the bar one notch lower",
  assisted_pullup_machine: "Use less help from the stack",
  ball_leg_curl: "Pause with your hips high",
  single_leg_calf_raise: "Pause 2 seconds at the top",
};
/** FB-045: whether the app moves this exercise's weight by itself. */
export const automaticLoad = (e: Exercise, load: Load) => !isBodyweightOnly(e.id) && !(load === "bodyweight" && NO_ADDED_WEIGHT.has(e.id));

export function startLoad(tier: string, item: { start_load: Record<string, unknown> }): Load {
  const raw = item.start_load[tier] ?? item.start_load["tier_2"];
  return pickChoice(raw as Load | { recommended: Load });
}

/**
 * What can take over a slot when today rules its exercise out: the approved replacements of that slot. A focus list
 * can hold a replacement itself (the landmine squat), then its stand-ins are the others for the same program exercise.
 */
const standInsFor = (slot: string) => {
  const roots = replacements.find((r) => r.id === slot)?.replaces ?? [slot];
  return allExercises.filter((e) => e.id !== slot && replacements.some((r) => r.id === e.id && r.replaces.some((x) => roots.includes(x))));
};

/** A package with an ease-in (Functional) is still in it: not started yet, or started too recently. */
export function easingIn(sessionId: string | null | undefined, t: Training, now: string): boolean {
  const pkg = packageOf(sessionId)?.pkg;
  if (!pkg?.easeInDays) return false;
  // Weeks done the other way (Quick or Split), or in a package merged into this family, count too.
  const own = new Set(packages.filter((p) => p.id === pkg.id || (pkg.family && p.family === pkg.family)).map((p) => p.id));
  const ids = new Set(packages.filter((p) => own.has(p.id) || (p.mergedInto && own.has(p.mergedInto))).flatMap((p) => p.sessions.map((s) => s.id)));
  const first = finishedSessions(t).filter((s) => s.focus && ids.has(s.focus)).map((s) => s.finished_at!).sort()[0];
  return !first || daysBetween(first, now) < pkg.easeInDays;
}

/**
 * FB-090: the round of the days on this person's shield. Packages with muscles keep `splitRound`; the other packages
 * with set days can be done in any order too. Null for Full body and My plan, whose shields only show progress.
 */
export function dayRound(profile: Profile, t: Training) {
  const split = splitRound(profile, t);
  if (split) return split;
  const pkg = findPackage(profile.workout_package);
  const def = shieldFor(profile.workout_package);
  if (!pkg || !def.pick) return null;
  const worked = new Set(t.sets.map((s) => s.session_id));
  // The other level, and Gentle strength, count as this level's day with the same part.
  const trained = finishedSessions(t)
    .filter((s) => worked.has(s.id))
    .map((s) => ({ finished_at: s.finished_at!, focus: pkg.sessions[def.parts.findIndex((p) => p.ids.includes(s.focus ?? ""))]?.id ?? null }));
  const sessions = pkg.sessions.map((s, i) => ({ id: s.id, label: def.parts[i]!.label }));
  return { pkg, ...muscleRound(sessions, trained) };
}

/** FB-063: the session that is due in this person's package, or null when they follow A and B. */
export function dueInPackage(profile: Profile, t: Training): string | null {
  const pkg = findPackage(profile.workout_package);
  const ids = packageSessionIds(profile);
  if (!pkg || ids.length === 0) return null;
  const round = dayRound(profile, t);
  return round ? round.next : nextInPackage(ids, finishedSessions(t).map((s) => ({ finished_at: s.finished_at!, focus: s.focus ?? null })));
}

/** This person's muscle round, or null when their package has no rounds (full body split, Push & Pull). A session counts once a set is logged. */
export function splitRound(profile: Profile, t: Training) {
  const pkg = findPackage(profile.workout_package);
  if (!pkg?.muscles) return null;
  const worked = new Set(t.sets.map((s) => s.session_id));
  // A day the split no longer has counts as the one that took it over.
  const today = (id: string | null | undefined) => pkg.retired?.find((r) => r.session.id === id)?.countsAs ?? id ?? null;
  const trained = finishedSessions(t).filter((s) => worked.has(s.id)).map((s) => ({ finished_at: s.finished_at!, focus: today(s.focus) }));
  const sessions = pkg.sessions.map((s) => ({ id: s.id, label: s.muscle ?? s.id }));
  return { pkg, ...muscleRound(sessions, trained) };
}

export type TodayInput = {
  profile: Profile;
  training: Training;
  now: string;
  lowEnergy: boolean;
  knee: KneeStatus;
  /** Slot choice made on the screen, e.g. the hip thrust. */
  chosen?: Record<string, string>;
  /** The open session, so today's swaps apply. */
  sessionId?: string;
  /** The ±30-minute version. */
  short?: boolean;
  /** FB-024, FB-063: a ready-made session id (src/content/focus-sessions.ts, packages.ts); none means the recommended A or B. */
  focus?: string | null;
  /** Today's hurt hand from the quick check. */
  hand?: HandStatus;
  /** Today's sore back from the quick check. */
  back?: boolean;
};

/**
 * The ready-made session of an id, with this person's exercises for a day of My plan (FB-104). A day that is gone
 * (removed on another phone) takes the last one; with no plan left, it is A or B.
 */
function sessionFor(profile: Profile, id: string | null) {
  const found = findFocus(id);
  const at = packageOf(id);
  if (!found || at?.pkg !== customPackage) return found;
  const days = customDays(profile);
  const day = days[at.at - 1] ?? days.at(-1);
  return day && { ...found, items: day.map((exercise) => ({ exercise, target: targetFor(exercise) ?? { reps: { min: 10, max: 12 }, seconds: null, per: null } })) };
}

/** Starting load of any exercise for a tier: a program item's, or a replacement's own. */
export function startLoadFor(tier: string, exerciseId: string): Load {
  for (const p of programs) {
    for (const item of p.items) {
      const ids = typeof item.exercise === "string" ? [item.exercise] : item.exercise.options;
      if (ids.includes(exerciseId)) return startLoad(tier, item);
    }
  }
  const own = (replacements.find((x) => x.id === exerciseId) ?? findExercise(exerciseId))?.start_load;
  if (own) return (own[tier] ?? own["tier_2"] ?? "bodyweight") as StartLoad;
  return "bodyweight";
}

/** An exercise's own reps or seconds. A replacement without its own takes them from the program exercise it stands in for. */
export function targetFor(exerciseId: string): Target | null {
  const replacement = replacements.find((r) => r.id === exerciseId);
  if (replacement?.target) return replacement.target;
  const id = replacement?.replaces[0] ?? exerciseId;
  const items = programs.flatMap((p) => p.items);
  return items.find((i) => (typeof i.exercise === "string" ? [i.exercise] : i.exercise.options).includes(id))?.target
    // The standing calf raise is in a focus session only (FB-062).
    ?? focusSessions.flatMap((f) => f.items).find((i) => i.exercise === id)?.target
    ?? findExercise(id)?.target ?? null;
}

/** FB-074: how long to hold a core move or stretch, or null when it is counted in reps. */
export function holdOf(id: string): { seconds: number; eachSide: boolean } | null {
  const t = targetFor(id);
  return t?.reps ? null : { seconds: t?.seconds ?? sessionOrder.core.hold_seconds, eachSide: t?.per === "side" };
}

/** What one round of a core move is: its own target, or the Big 3's short hold. */
export const coreDose = (id: string): string => {
  const t = targetFor(id);
  return t?.reps ? `${t.reps.min}-${t.reps.max} reps` : `Hold ${holdOf(id)!.seconds} s`;
};

/**
 * FB-073: picks whose turn it is among moves for the same muscle (docs/RULES.md "Full body mix"). It reads everything
 * as of the start of the session, so nothing logged, swapped or marked missing halfway changes the mix.
 */
function turnPicker(t: Training, o: { startedAt: string; sessionId: string | undefined; avoid: Avoid; knee: KneeStatus }) {
  // Without this session's own knee row, so Today and the open session read the same knee mode.
  const kneeMode = o.knee !== "none" || kneeModeNow({ ...t, pains: t.pains.filter((p) => !o.sessionId || p.session_id !== o.sessionId) });
  const swapped = permanentSwaps(t).filter((s) => s.created_at < o.startedAt);
  /** What a move really is for this person: a permanent swap follows it here too. */
  const actual = (id: string) => swapped.findLast((s) => s.from_exercise === id)?.to_exercise ?? id;
  const fits = (id: string) => {
    const e = exercise(actual(id));
    const machine = e.machine_id === null ? undefined : machineRow(t, e.machine_id);
    const absent = machine?.status === "absent" && machine.updated_at < o.startedAt;
    return !absent && !isRuledOut(e, o.avoid) && !(kneeMode && e.knee_heavy);
  };
  // The hip thrust is the bridge's next step, so it takes the bridge's turn.
  const turn = (id: string) => lastTurn(t, [...new Set([id, actual(id)])].flatMap((x) => (x === "glute_bridge" ? [x, "hip_thrust"] : [x])));
  return (options: readonly string[]) => waitedLongest(options.filter(fits), turn);
}

export function buildToday({ profile, training, now, lowEnergy, knee, chosen = {}, sessionId, short = false, focus = null, hand = "none", back = false }: TodayInput): Today {
  const noHeavy = profile.is_pregnant_or_breastfeeding === true;
  const avoid: Avoid = { hand, back, noHeavy };
  const finished = finishedSessions(training);
  const template = nextTemplate(
    finished.map((s) => ({ template: s.template, finished_at: s.finished_at!, focus: s.focus ?? null })),
  );
  const focusSession = sessionFor(profile, focus);
  const level = levelOf(profile);
  // Read as of the session's start, so nothing changes halfway or past midnight.
  const startedAt = training.sessions.find((s) => s.id === sessionId)?.started_at ?? now;
  const before = finished.filter((s) => s.id !== sessionId).map((s) => s.finished_at!).sort();
  const lastAt = before.at(-1) ?? null;
  const backFromBreak = lastAt !== null && daysBetween(lastAt, startedAt) > BREAK_DAYS;
  const easing = easingIn(focus, training, startedAt);
  const sets = setsForToday(baseSets(before[0] ?? null, startedAt, level.fullSetsFromStart, lastAt), {
    lowEnergy,
    heavySorenessLast: heavySorenessLast(training),
  });
  const kneeMode = kneeModeNow(training) || knee !== "none";
  const tier = profile.level ? level.tier : (profile.tier ?? "tier_2");
  const program = programs.find((p) => p.id === template)!;

  // A focus list reuses the same slot logic: its items have no per-tier column, so a new exercise starts from
  // its own starting load (program column or replacement), like a swap. Saved loads always win.
  const eased = new Map(easedSettings(training, now).map((e) => [e.exerciseId, e.kg]));
  const reduced = lowEnergy || heavySorenessLast(training);

  const push = pushToday(weakMusclesNow(training), { reduced, back, short, knee: knee !== "none" });
  // FB-039: only the session the shorter week recommends gets the extra sets, on the same safe days as weak muscles.
  const inTurn = turnPicker(training, { startedAt, sessionId, avoid, knee });
  type Source = { exercise: string | { recommended: string }; target: Target; sets?: number; start_load?: Record<string, unknown> };
  // FB-073: full body keeps the muscles of A or B, with the move that waited longest for each.
  const source: Source[] = focusSession
    ? focusSession.items
    : program.items.map((item) => {
        const id = pickChoice(item.exercise);
        const pick = inTurn(slotVariants[id] ?? [id]) ?? id;
        return pick === id ? item : { exercise: pick, target: targetFor(pick)!, ...(item.sets ? { sets: item.sets } : {}) };
      });
  const week = short ? null : catchUpAt(training, profile.sessions_per_week, startedAt);
  const catchUp = week && week.pick === weekPickOf(focus) ? week : null;
  const gets = (pattern: string | null) => {
    const area = areaOf(pattern);
    return area !== null && !!catchUp?.extra.includes(area) && pushToday([pattern!], { reduced, back, short, knee: knee !== "none" }).length > 0;
  };
  const toItem = (item: (typeof source)[number]): PlanItem => {
    const rec = pickChoice(item.exercise);
    const glute = rec === "glute_bridge" ? glutePick(lastSetsFor(training, "glute_bridge")) : null;
    const slotKey = glute ? "glute" : rec;
    // The hip thrust can carry a bar, so a sore back or hand keeps the bridge (RULES.md "Back").
    const programId = glute ? (back || hand !== "none" ? rec : (chosen[slotKey] ?? glute.recommended)) : rec;
    const swap = swapFor(training, rec, sessionId);
    // A hurt hand or sore back: a stand-in for this slot (bench squat for the goblet squat), otherwise skip it today.
    // One-legged moves wait until knee mode ends (RULES.md "Knees").
    const planned = exercise(swap?.to_exercise ?? programId);
    const rest = restFor(avoid, kneeMode && planned.knee_heavy ? exercise(KNEE_SQUAT_ID) : planned, standInsFor(rec));
    const id = rest.use;
    const e = exercise(id);
    const standIn = id !== planned.id;
    const saved = loadFromKg(eased.get(id) ?? settingFor(training, id)?.current_weight_kg ?? null);
    const load = saved ?? (swap || standIn || !item.start_load ? startLoadFor(tier, id) : startLoad(tier, { start_load: item.start_load }));
    const history = setHistory(training, id);
    const last = history[0] ?? null;
    const kind = equipmentKind(e);
    const automatic = automaticLoad(e, load);
    const held = easing || increasesHeld({ lowEnergy, back, kneeRestsThis: kneeMode && isLegExercise(e.pattern), pregnant: profile.is_pregnant_or_breastfeeding });
    // A swap can cross muscle groups (FB-036), and a stand-in can count reps where the carry counts seconds.
    const own = (swap || standIn ? targetFor(id) : null) ?? item.target;
    // Easing in: more, lighter reps. Carries, holds and the few slow reps of a get-up stay as they are.
    const target = easing && own.reps && own.reps.min >= EASE_IN_REPS.from ? { ...own, reps: { min: EASE_IN_REPS.min, max: EASE_IN_REPS.max } } : own;
    const planned_sets = Math.min(sets, item.sets ?? sets);
    const bottom = isTimed(e) ? (target.seconds ?? 30) : (target.reps?.min ?? 10);
    const start = prefill({ lastSets: last, load, bottom, plannedSets: planned_sets, reduced: reduced || backFromBreak || item.sets !== undefined, bonusLast: pushedLastTime(training, id, e.pattern) || caughtUpLastTime(training, profile.sessions_per_week, id, e.pattern) || tooEasyBefore(training, id) ? 1 : 0 });
    // FB-015: one set on top of the plan for a weak muscle. It never stacks on a set already added.
    const pushed = e.pattern !== null && push.includes(e.pattern);
    const extra = gets(e.pattern);
    // FB-052: felt too easy last time, on the same safe days.
    const more = tooEasyLastTime(training, id, load) && pushToday([e.pattern ?? ""], { reduced, back, short, knee: knee !== "none" }).length > 0;
    const count = pushed || extra || more ? Math.max(start.sets, planned_sets + 1) : start.sets;
    const startReps = Array.from({ length: count }, (_, i) => start.reps[i] ?? start.reps.at(-1)!);
    const repGoal = !automatic && target.reps && NEXT_STEP[id] ? repGoalFor({ last, load, startReps, top: target.reps.max, held }) : null;
    return {
      exercise: e,
      machineName: machines.find((m) => m.id === e.machine_id)?.name_id ?? null,
      target,
      sets: count,
      startReps,
      pushed,
      extra,
      last,
      goal: automatic ? goalFor({ last, load, kind, startReps, seconds: target.seconds ?? null, held }) : repGoal === "top" ? null : repGoal,
      nextStep: repGoal === "top" ? NEXT_STEP[id]! : null,
      top: topReps(load, kind),
      held,
      automatic,
      load,
      kind,
      offerThrust: !back && hand === "none" && !swap && !standIn && (glute?.offerThrust ?? false),
      skipped: (knee === "stop_legs" && isLegExercise(e.pattern)) || rest.skipped,
      slot: rec,
      swappedFrom: (swap || standIn) && id !== rec ? rec : null,
      retryMachine: e.machine_id !== null && machineStatus(training, e.machine_id) === "not_found_yet",
    };
  };
  const mapped = source.map(toItem);
  // A weak muscle that the recommended session doesn't train gets one exercise for it, from the other session,
  // or from a focus session when neither has it (calves, FB-062), or straight from the exercise list (FB-068).
  // Focus sessions were picked by the person, so nothing is added to them.
  if (!focusSession) {
    const trained = new Set(mapped.filter((i) => !i.skipped).map((i) => i.exercise.pattern));
    const missing = push.find((p) => !trained.has(p));
    const extra = [...programs.flatMap((p) => p.items), ...focusSessions.flatMap((f) => f.items)].find((i) => exercise(pickChoice(i.exercise)).pattern === missing)
      ?? exercises.flatMap((e) => (missing && e.pattern === missing && e.target ? [{ exercise: e.id, target: e.target }] : []))[0];
    if (extra) mapped.push(toItem(extra));
  }

  // A swap can land on an exercise that is already in a focus list (chest press swapped to the cable press on a
  // Chest day): keep the first, so nothing shows twice.
  const all = mapped.filter((item, i) => mapped.findIndex((x) => x.exercise.id === item.exercise.id) === i);
  const items = short ? shortItems(all, SHORT_LOAD_EXERCISES) : all;

  const cores = coreChoices(training, { kneeMode, avoid, taken: items.filter((i) => !i.skipped).map((i) => i.exercise.id) });

  const wu = warmupChoices(
    allowedToday(sessionOrder.warmup.options.map(exercise), avoid).map((e) => ({ id: e.id, ...(e.knee_heavy ? { knee_heavy: true as const } : {}) })),
    sessionOrder.warmup.recommended,
    kneeMode,
  );

  return {
    template,
    focus: focusSession ? { id: focusSession.id, name: focusSession.name } : null,
    easing,
    catchUp,
    short,
    warmupMinutes: short ? SHORT_WARMUP_MINUTES : sessionOrder.warmup_minutes,
    sets,
    kneeMode,
    restLegs: knee === "stop_legs",
    hand,
    back,
    noHeavy,
    // A sore back: the recumbent bike is the gentlest (CONTENT.md).
    warmup: { recommended: back && wu.options.includes(KNEE_WARMUP_ID) ? KNEE_WARMUP_ID : wu.recommended, options: wu.options.map((id) => ({ id, name: exercise(id).name, tip: exercise(id).cues[0] ?? null })) },
    core: {
      ...pickedCore(training, cores, sessionId),
      rounds: sessionOrder.core.rounds,
      choices: cores,
    },
    items,
    cardio: { exercise: exercise(sessionOrder.cardio.exercise_id), minutes: sessionOrder.cardio.minutes },
    // FB-018: on a sore day only the walk (the first move) stays.
    cooldown: (knee !== "none" || hand !== "none" || back
      ? sessionOrder.cooldown.exercise_ids.slice(0, 1)
      : [...sessionOrder.cooldown.exercise_ids, ...(packageOf(focusSession?.id)?.pkg.cooldown ?? [])]
    ).map(exercise),
  };
}
