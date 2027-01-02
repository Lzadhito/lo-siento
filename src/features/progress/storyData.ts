import { findExercise } from "../../content";
import { buildEvents, statuses, type Status } from "../../domain/achievements/achievements";
import { dayStreak, weeks } from "../../domain/consistency/consistency";
import { sessionMinutes } from "../../domain/consistency/shareSummary";
import { crownStage } from "../../domain/quest/crown";
import { questSteps } from "../../domain/quest/quest";
import { localDate, weekStart } from "../../domain/week/week";
import { countedSessionRows, countedWalkRows, countedWorkouts, type Training } from "../session/history";
import { isTimed } from "../session/plan";
import * as copy from "./copy";
import { newLevels } from "./strength";

export type Medal = { big: string; small: string; title: string; line: string };

/** What goes on the story picture of one session. No body weight, food, name or notes. */
export type Story = {
  /** Up to three, the most important first. */
  wins: Medal[];
  streak: number;
  /** Last week and this week, Monday first, `true` for a day trained. */
  weeks: boolean[][];
  stats: string;
  crown: number;
};

const DAY = 86_400_000;

/** More weight on these means more help, so it is never a best. */
const HELPED = new Set(["assisted_pullup_machine"]);

/** Exercises whose top weight beat every earlier session, biggest jump first. */
function newBests(t: Training, sessionId: string, earlier: ReadonlySet<string>): (Medal & { id: string })[] {
  const top = new Map<string, { now: number; before: number }>();
  for (const x of t.sets) {
    const mine = x.session_id === sessionId;
    if (!x.weight_kg || (!mine && !earlier.has(x.session_id))) continue;
    const row = top.get(x.exercise_id) ?? { now: 0, before: 0 };
    if (mine) row.now = Math.max(row.now, x.weight_kg);
    else row.before = Math.max(row.before, x.weight_kg);
    top.set(x.exercise_id, row);
  }
  return [...top]
    .filter(([id, w]) => {
      const e = findExercise(id);
      return e && !isTimed(e) && !HELPED.has(id) && w.before > 0 && w.now > w.before;
    })
    .sort(([, a], [, b]) => b.now / b.before - a.now / a.before)
    .map(([id, w]) => ({ id, big: String(w.now), small: "kg", title: findExercise(id)!.name, line: copy.storyBest }));
}

/** The training badges these workouts have earned. */
function badges(t: Training, target: number, now: string): Status[] {
  const sessions = countedSessionRows(t);
  const events = buildEvents({
    sessions: sessions.map((s) => ({ id: s.id, finished_at: s.finished_at!, variant: s.variant })),
    classTimes: [...t.classes, ...countedWalkRows(t)].map((c) => c.done_at),
    sets: t.sets,
    completeWeeks: weeks(countedWorkouts(t), target, now)
      .filter((w) => w.complete)
      .map((w) => w.week),
    foodEatenAt: [],
  });
  return statuses(events).filter((s) => s.unlockedAt !== null);
}

const badgeMedal = (b: Status): Medal => ({
  ...(b.kind === "sessions"
    ? { big: String(b.n), small: copy.storyDone }
    : b.kind === "completeWeeks"
      ? { big: String(b.n), small: copy.storyWeeks(b.n) }
      : { big: b.icon, small: "" }),
  title: b.title,
  line: copy.storyBadge,
});

/** The story of one finished gym session, as things stood when it ended. Null if it isn't there. */
export function storyOf(all: Training, sessionId: string, target: number): Story | null {
  const s = countedSessionRows(all).find((x) => x.id === sessionId);
  if (!s) return null;
  const end = s.finished_at!;
  const t: Training = {
    ...all,
    sessions: all.sessions.filter((x) => x.finished_at !== null && x.finished_at <= end),
    classes: all.classes.filter((x) => x.done_at <= end),
    walks: all.walks.filter((x) => x.done_at <= end),
  };
  const sets = t.sets.filter((x) => x.session_id === s.id);
  const earlier = new Set(t.sessions.filter((x) => x.id !== s.id).map((x) => x.id));
  const had = new Set(badges({ ...t, sessions: t.sessions.filter((x) => x.id !== s.id) }, target, end).map((b) => b.id));

  // A muscle that got stronger shows its weight, never a level number.
  const grown = newLevels(t, s.id);
  const muscles = grown.map((g) => ({ big: String(g.best.now.set.kg), small: "kg", title: g.name, line: copy.storyStronger }));
  // The same lift isn't shown twice.
  const bests = newBests(t, s.id, earlier)
    .filter((b) => !grown.some((g) => g.best.exercise.id === b.id))
    .map(({ id: _, ...medal }) => medal);
  const earned = badges(t, target, end)
    .filter((b) => !had.has(b.id))
    .map(badgeMedal);
  // One of each kind first, then whatever is left.
  const kinds = [muscles, bests, earned];
  const wins = [...kinds.flatMap((k) => k.slice(0, 1)), ...kinds.flatMap((k) => k.slice(1))].slice(0, 3);

  const counted = countedWorkouts(t);
  const days = new Set(counted.map((at) => localDate(at)));
  const monday = Date.parse(`${weekStart(end)}T00:00:00Z`);
  const row = (from: number) => Array.from({ length: 7 }, (_, i) => days.has(new Date(from + i * DAY).toISOString().slice(0, 10)));
  const lastSet = sets.reduce<string | null>((a, x) => (a === null || x.created_at > a ? x.created_at : a), null);
  return {
    wins,
    streak: dayStreak(counted, target, end),
    weeks: [row(monday - 7 * DAY), row(monday)],
    stats: copy.storyStats(sessionMinutes(s.started_at, end, lastSet), new Set(sets.map((x) => x.exercise_id)).size, sets.length),
    crown: crownStage(questSteps(counted).steps),
  };
}

