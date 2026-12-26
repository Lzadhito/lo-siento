import { HEAVY_LIFTS_AFTER_DAYS, KNEE_CLEAN_SESSIONS, KNEE_STOP_SCORE, LEG_PATTERNS, MIN_SETS, SORENESS_HEAVY_MIN } from "../constants";

/** RULES.md "Danger signs": the app tells the user to stop and see a doctor. */
export const DANGER_SIGNS = [
  { id: "pain_down_legs", label: "Pain spreading down a leg" },
  { id: "numb_weak", label: "Numbness or weakness" },
  { id: "chest_pain", label: "Chest pain" },
  { id: "dizzy", label: "Dizziness" },
  { id: "short_breath", label: "Unusual shortness of breath" },
] as const;

export type DangerSignId = (typeof DANGER_SIGNS)[number]["id"];

export const hasDangerSign = (selected: readonly string[]): boolean =>
  selected.some((s) => DANGER_SIGNS.some((d) => d.id === s));

export type KneeCheck = { score: number; sharp: boolean; swelling: boolean; unstable: boolean };
export type KneeStatus = "none" | "friendly" | "stop_legs";

export const isKneeClean = (c: KneeCheck): boolean => c.score === 0 && !c.sharp && !c.swelling && !c.unstable;

/**
 * RULES.md "Knees". Sharp, swollen or unstable: stop legs. Score 4+: stop legs (assumption).
 * Score 1-3: knee-friendly, unless it is worse than last time (cautious: then stop legs).
 */
export function kneeStatus(check: KneeCheck, previousScore: number | null = null): KneeStatus {
  if (check.sharp || check.swelling || check.unstable || check.score >= KNEE_STOP_SCORE) return "stop_legs";
  if (check.score === 0) return "none";
  if (previousScore !== null && check.score > previousScore) return "stop_legs";
  return "friendly";
}

/**
 * The quick check's one-tap "Knee hurts" (FB-029). It doesn't ask how bad, so it takes the cautious reading:
 * saved at the score that stops leg training today (assumption, RULES.md "Knees").
 */
export const kneeFromChip = (hurts: boolean): KneeCheck => ({ score: hurts ? KNEE_STOP_SCORE : 0, sharp: false, swelling: false, unstable: false });

/** Knee mode is on when any of the last 2 knee checks (oldest first) had pain. Two clean ones end it. */
export function kneeModeOn(checksOldestFirst: KneeCheck[]): boolean {
  return checksOldestFirst.slice(-KNEE_CLEAN_SESSIONS).some((c) => !isKneeClean(c));
}

/** Leg training is squat and knee-flexion patterns (RULES.md "stop leg training"). */
export const isLegExercise = (pattern: string | null): boolean =>
  pattern !== null && (LEG_PATTERNS as readonly string[]).includes(pattern);

export const isHeavySoreness = (soreness: number | null): boolean => soreness !== null && soreness >= SORENESS_HEAVY_MIN;

/** Sets for today: low energy or heavy soreness last time each remove one set, never below the minimum. */
export function setsForToday(base: number, o: { lowEnergy: boolean; heavySorenessLast: boolean }): number {
  return Math.max(MIN_SETS, base - (o.lowEnergy ? 1 : 0) - (o.heavySorenessLast ? 1 : 0));
}

/** Quick check: which hand hurts today. Saved as one pain row per hand (area hand_left or hand_right). */
export type HandStatus = "none" | "left" | "right" | "both";
export const HAND_AREAS = { left: "hand_left", right: "hand_right" } as const;

export const handAreas = (h: HandStatus): string[] =>
  h === "both" ? [HAND_AREAS.left, HAND_AREAS.right] : h === "none" ? [] : [HAND_AREAS[h]];

export function handStatusFrom(areas: readonly string[]): HandStatus {
  const left = areas.includes(HAND_AREAS.left);
  const right = areas.includes(HAND_AREAS.right);
  return left && right ? "both" : left ? "left" : right ? "right" : "none";
}

/** What today's quick check rules out: gripping with a hurt hand, loading a sore back. */
export type Avoid = {
  hand: HandStatus;
  back: boolean;
  /** Heavy free-bar lifts are off: back-safe moves, or too early (heavyLifts). */
  noHeavy?: boolean;
};

export type HeavyLifts = "open" | "back_safe" | "pregnant" | "too_early";

/**
 * RULES.md "Barbell": may this person see the heavy free-bar lifts? Back-safe moves and pregnancy or breastfeeding
 * switch them off. Otherwise they open HEAVY_LIFTS_AFTER_DAYS after the first finished session, or right away for a
 * regular gym-goer (level "Going strong").
 */
export function heavyLifts(o: { backSafe: boolean; pregnant: boolean; experienced: boolean; firstSession: string | null; now: string }): HeavyLifts {
  if (o.pregnant) return "pregnant";
  if (o.backSafe) return "back_safe";
  if (o.experienced) return "open";
  const days = o.firstSession === null ? 0 : (Date.parse(o.now) - Date.parse(o.firstSession)) / 86_400_000;
  return days >= HEAVY_LIFTS_AFTER_DAYS ? "open" : "too_early";
}

type RestFlags = { id: string; uses_hands?: true; loads_back?: true; heavy_back?: true };

export const isRuledOut = (e: Omit<RestFlags, "id">, a: Avoid): boolean =>
  (a.hand !== "none" && e.uses_hands === true) || (a.back && e.loads_back === true) || (a.noHeavy === true && e.heavy_back === true);

/**
 * Rest rule: an exercise that is ruled out today gives way to a stand-in for the same slot (approved replacements
 * only), or is skipped. For hands, either one counts: no one-sided work today.
 */
export function restFor(avoid: Avoid, exercise: RestFlags, standIns: readonly RestFlags[]): { use: string; skipped: boolean } {
  if (!isRuledOut(exercise, avoid)) return { use: exercise.id, skipped: false };
  const free = standIns.find((s) => !isRuledOut(s, avoid));
  return free ? { use: free.id, skipped: false } : { use: exercise.id, skipped: true };
}

export const allowedToday = <T extends { uses_hands?: true; loads_back?: true }>(list: readonly T[], avoid: Avoid): T[] =>
  list.filter((e) => !isRuledOut(e, avoid));
