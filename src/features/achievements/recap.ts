import type { Profile } from "../../data/types";
import { statuses, unlocked, type Status } from "../../domain/achievements/achievements";
import { weeks } from "../../domain/consistency/consistency";
import { newLevels, type GroupStrength } from "../progress/strength";
import { questOf, type Quest } from "../quest/data";
import { countedSessionRows, countedWorkouts, finishedSessions, type Training } from "../session/history";
import { earnedShields, paintedBySession, type Earned, type ShieldNews } from "../shields/data";
import { eventsOf } from "./data";

/** What the finish screen of one past gym workout showed (FB-109). */
export type Recap = {
  from: number;
  quest: Quest;
  week: number;
  levels: GroupStrength[];
  shield: Earned | null;
  painted: ShieldNews["latest"];
  unlocked: Status[];
};

/** The person's history as it stood when `at` was finished, without the workout `without`. */
function asOf(t: Training, at: string, without?: string): Training {
  const sessions = finishedSessions(t).filter((s) => s.finished_at! <= at && s.id !== without);
  const ids = new Set(sessions.map((s) => s.id));
  return {
    ...t,
    sessions,
    sets: t.sets.filter((s) => ids.has(s.session_id)),
    classes: t.classes.filter((c) => c.done_at <= at),
    walks: t.walks.filter((w) => w.done_at <= at),
  };
}

/** Worked out again from the rows, so a corrected or removed workout is reflected. Null if the workout doesn't count. */
export function recapOf(t: Training, profile: Profile, sessionId: string): Recap | null {
  const session = countedSessionRows(t).find((s) => s.id === sessionId);
  if (!session) return null;
  const at = session.finished_at!;
  const when = new Date(at);
  const after = asOf(t, at);
  const before = asOf(t, at, sessionId);
  const quest = questOf(after, when);
  const done = (x: Training) => unlocked(statuses(eventsOf(x, profile.sessions_per_week, when)));
  const had = new Set(done(before).map((a) => a.id));
  return {
    from: questOf(before, when).steps,
    quest,
    week: weeks(countedWorkouts(after), profile.sessions_per_week, when).at(-1)?.count ?? 0,
    levels: newLevels(after, sessionId),
    shield: earnedShields(after).find((e) => e.sessionId === sessionId) ?? null,
    painted: paintedBySession(after, sessionId),
    unlocked: done(after).filter((a) => !had.has(a.id)),
  };
}
