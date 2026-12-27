import { BREAK_DAYS, CATCH_UP_SESSIONS_PER_WORKOUT, CLASS_REST_DAYS } from "../constants";
import { dayIndex } from "./plan";
import { daysBetween, localDate, weekStart } from "./week";

// FB-039: when the days left can't hold the workouts left, today's recommendation changes. Rules in docs/RULES.md "Shorter week".

export type Area = "upper" | "legs";
export type Workout = { at: string; kind: "gym" | "class"; areas: readonly Area[] };

export type CatchUp = {
  /** The half to train today, or null for the usual full-body A or B. */
  pick: Area | null;
  /** Training days left this week, today included. */
  days: number;
  /** The areas whose exercises get one extra set today. Empty when the days left would add more than was missed. */
  extra: Area[];
};

const AREA_OF: Record<string, Area> = {
  squat: "legs",
  hinge: "legs",
  knee_flexion: "legs",
  calf_raise: "legs",
  hip_abduction: "legs",
  hip_adduction: "legs",
  toe_raise: "legs",
  horizontal_push: "upper",
  vertical_push: "upper",
  vertical_pull: "upper",
  horizontal_pull: "upper",
  side_raise: "upper",
  rear_fly: "upper",
  shrug: "upper",
  elbow_flexion: "upper",
  elbow_extension: "upper",
};
/** Carries work grip and core in every session, so they belong to neither half. */
export const areaOf = (pattern: string | null): Area | null => (pattern === null ? null : (AREA_OF[pattern] ?? null));

const AREAS: readonly Area[] = ["upper", "legs"];
const other = (a: Area): Area => (a === "upper" ? "legs" : "upper");
const daysApart = (from: string, to: string) => (Date.parse(localDate(to)) - Date.parse(localDate(from))) / 86_400_000;

/**
 * Null when the week still fits, and in the cases where more work is a bad idea: already trained today, the first
 * week of training, more than BREAK_DAYS off, or both halves still resting.
 * `counted` are the times that count for the week; `workouts` is everything done, with what it trained.
 */
export function catchUp(o: { counted: readonly string[]; workouts: readonly Workout[]; target: number; now: string }): CatchUp | null {
  const { target, now } = o;
  const week = weekStart(now);
  const past = o.workouts.filter((w) => w.at < now).sort((a, b) => a.at.localeCompare(b.at));
  const gym = past.filter((w) => w.kind === "gym");
  const lastGym = gym.at(-1);
  if (!lastGym || weekStart(gym[0]!.at) === week || daysBetween(lastGym.at, now) > BREAK_DAYS) return null;
  if (past.some((w) => daysApart(w.at, now) === 0)) return null;

  const done = o.counted.filter((at) => at < now && weekStart(at) === week).length;
  const days = 7 - dayIndex(now);
  const missing = target - done - days;
  if (!(missing > 0)) return null;

  // Worked yesterday, or by a class that no gym session followed (the same window as the class suggestion).
  const resting = past.filter((w) => {
    const ago = daysApart(w.at, now);
    return ago <= 1 || (w.kind === "class" && ago <= CLASS_REST_DAYS && w.at > lastGym.at);
  });
  const rested = AREAS.filter((a) => !resting.some((w) => w.areas.includes(a)));
  if (rested.length === 0) return null;

  const lastHalf = past.filter((w) => w.areas.length === 1).at(-1)?.areas[0];
  const pick = rested.length === 1 ? rested[0]! : days === 1 ? null : lastHalf ? other(lastHalf) : "upper";
  const extra = days <= missing * CATCH_UP_SESSIONS_PER_WORKOUT ? (pick ? [pick] : [...AREAS]) : [];
  return { pick, days, extra };
}
