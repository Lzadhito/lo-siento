import { COMEBACK_DAYS, PATH_REWARD_STEPS, PATH_STEPS, PATH_STOPS } from "../constants";
import { localDate } from "../week/week";

// FB-048: every counted workout is a step on a path of PATH_STEPS. Rules in docs/RULES.md "Quest path".

const dayNo = (at: string) => Date.parse(localDate(at)) / 86_400_000;

/** Coming back after COMEBACK_DAYS full days without a workout is a double step. */
const isComeback = (before: string | undefined, at: string) => before !== undefined && dayNo(at) - dayNo(before) > COMEBACK_DAYS;

/** Steps in total from the times of counted workouts, and whether the latest was a double step. */
export function questSteps(counted: readonly string[]): { steps: number; doubled: boolean } {
  let steps = 0;
  let doubled = false;
  const times = [...counted].sort();
  times.forEach((at, i) => {
    doubled = isComeback(times[i - 1], at);
    steps += doubled ? 2 : 1;
  });
  return { steps, doubled };
}

export type Path = {
  /** Finished paths. */
  done: number;
  /** Steps on the current path, 0 to PATH_STEPS - 1. */
  at: number;
  /** Total steps where the current path began: step n of it is `start + n`. */
  start: number;
  /** The next stop on this path, 1 to PATH_STEPS. */
  next: number;
};

export function pathOf(steps: number): Path {
  const done = Math.floor(steps / PATH_STEPS);
  const start = done * PATH_STEPS;
  const at = steps - start;
  return { done, at, start, next: PATH_STOPS.find((s) => s > at)! };
}

/** Total steps where the current path holds the person's own rewards. */
export const rewardSteps = (steps: number) => PATH_REWARD_STEPS.map((s) => pathOf(steps).start + s);

/** "Step 3" for a total of 3 or 15. */
export const stepOnPath = (total: number) => ((total - 1) % PATH_STEPS) + 1;

/** What one workout looks like to the win line. */
export type Done = {
  at: string;
  /** Minutes when it was a walk, by kind (walk, bike, elliptical). */
  walk?: { kind: string; minutes: number };
  /** A sport or a class: what it's called and how long. */
  activity?: { name: string; minutes: number };
  /** Best kg per exercise in a gym session. */
  loads?: Record<string, number>;
};

export type Win =
  | { kind: "level"; level: number; minutes: number }
  | { kind: "longest"; move: string; minutes: number }
  | { kind: "load"; exercise: string; kg: number }
  | { kind: "minutes"; minutes: number }
  | { kind: "activity"; name: string; minutes: number }
  | { kind: "week"; count: number }
  | { kind: "total"; count: number };

/**
 * One true thing about the latest workout, from the person's own history. The rarest comes first.
 * `history` is every workout, oldest first; `week` and `weekMinutes` cover the latest one's week.
 */
export function trueWin(o: { history: readonly Done[]; opened: { level: number; minutes: number } | null; weekCount: number; weekMinutes: number; total: number }): Win {
  if (o.opened) return { kind: "level", ...o.opened };
  const last = o.history.at(-1);
  const before = o.history.slice(0, -1);
  if (last?.walk) {
    const { kind, minutes } = last.walk;
    const longest = Math.max(0, ...before.flatMap((d) => (d.walk?.kind === kind ? [d.walk.minutes] : [])));
    if (longest > 0 && minutes > longest) return { kind: "longest", move: kind, minutes };
    if (o.weekMinutes > minutes) return { kind: "minutes", minutes: o.weekMinutes };
  }
  for (const [exercise, kg] of Object.entries(last?.loads ?? {})) {
    const best = Math.max(0, ...before.map((d) => d.loads?.[exercise] ?? 0));
    if (best > 0 && kg > best) return { kind: "load", exercise, kg };
  }
  if (last?.activity) return { kind: "activity", ...last.activity };
  if (o.weekCount > 1) return { kind: "week", count: o.weekCount };
  return { kind: "total", count: o.total };
}
