import { daysAgo, type Effort } from "../classes/classes";
import { BREAK_DAYS, WALK_COUNTS_MINUTES, WALK_EASY_MINUTES, WALK_LEVELS, WALKS_PER_LEVEL } from "../constants";
import { localDate } from "../week/week";

// FB-048: a walk (or bike, or elliptical) as a workout. Rules in docs/RULES.md "Walks".

export type Walk = { done_on: string; done_at: string; duration_min: number; effort: Effort };

const inOrder = <W extends Walk>(walks: readonly W[]) => [...walks].sort((a, b) => a.done_at.localeCompare(b.done_at));

export const minutesOn = (walks: readonly Walk[], day: string) => walks.filter((w) => w.done_on === day).reduce((sum, w) => sum + w.duration_min, 0);

/**
 * When walking counted as a workout: once per day, at the walk that brought the day to WALK_COUNTS_MINUTES.
 * Days in `taken` already have a gym session or a class, so walking adds nothing there.
 */
export function countedWalks<W extends Walk>(walks: readonly W[], taken: ReadonlySet<string> = new Set()): W[] {
  const sum = new Map<string, number>();
  return inOrder(walks).filter((w) => {
    const before = sum.get(w.done_on) ?? 0;
    sum.set(w.done_on, before + w.duration_min);
    return !taken.has(w.done_on) && before < WALK_COUNTS_MINUTES && before + w.duration_min >= WALK_COUNTS_MINUTES;
  });
}

export type WalkLevel = {
  /** 1 to 4. Never goes down. */
  level: number;
  /** Good walks at this level so far, up to WALKS_PER_LEVEL. */
  good: number;
  /** What to walk next: one level easier after a hard walk or a long break. */
  minutes: number;
};

export function walkLevel(walks: readonly Walk[], now: Date | string): WalkLevel {
  let at = 0;
  let good = 0;
  const all = inOrder(walks);
  for (const w of all) {
    if (w.effort === "hard" || w.duration_min < WALK_LEVELS[at]!) continue;
    good = Math.min(good + 1, WALKS_PER_LEVEL);
    if (good === WALKS_PER_LEVEL && at < WALK_LEVELS.length - 1) {
      at++;
      good = 0;
    }
  }
  const last = all.at(-1);
  const easier = last && (last.effort === "hard" || daysAgo(last.done_on, now) > BREAK_DAYS);
  return { level: at + 1, good, minutes: WALK_LEVELS[Math.max(0, at - (easier ? 1 : 0))]! };
}

export const topLevelDone = (l: WalkLevel) => l.level === WALK_LEVELS.length && l.good >= WALKS_PER_LEVEL;

export type Phase = { kind: "warmup" | "brisk" | "cooldown"; minutes: number };
export const phasesOf = (minutes: number): Phase[] => [
  { kind: "warmup", minutes: WALK_EASY_MINUTES },
  { kind: "brisk", minutes: minutes - 2 * WALK_EASY_MINUTES },
  { kind: "cooldown", minutes: WALK_EASY_MINUTES },
];

/** Where the timer is: the running phase and the seconds left in it, or null once the plan is done. */
export function phaseAt(minutes: number, elapsedSeconds: number): { index: number; phase: Phase; left: number } | null {
  let end = 0;
  for (const [index, phase] of phasesOf(minutes).entries()) {
    end += phase.minutes * 60;
    if (elapsedSeconds < end) return { index, phase, left: Math.ceil(end - elapsedSeconds) };
  }
  return null;
}

/** Longer than this and the timer was most likely forgotten. */
const FORGOTTEN_MINUTES = 180;

/** Minutes to save for a timer. A forgotten one falls back to its plan. */
export function timedMinutes(startedAt: string, plan: number, now: Date | string): number {
  const min = Math.floor((new Date(now).getTime() - new Date(startedAt).getTime()) / 60_000);
  return min > FORGOTTEN_MINUTES ? plan : Math.max(0, min);
}

/** Timers from today or yesterday can still be saved. */
export const timerIsCurrent = (startedAt: string, now: Date | string) => [0, 1].includes(daysAgo(localDate(startedAt), now));
