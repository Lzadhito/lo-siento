import { FULL_BODY, shields, type ShieldDef } from "../../content/shields";
import { emblemOf, paint, type Emblem, type FinishedShield, type Painting, type ShieldWorkout } from "../../domain/shields/shields";
import { finishedSessions, type Training } from "../session/history";

/** The finished sessions with a logged set, as the shields read them. A and B have no id of their own. */
export function shieldWorkouts(t: Training): ShieldWorkout[] {
  const sets = new Map<string, number>();
  for (const s of t.sets) sets.set(s.session_id, (sets.get(s.session_id) ?? 0) + 1);
  return finishedSessions(t)
    .filter((s) => sets.has(s.id))
    .map((s) => ({ id: s.id, finished_at: s.finished_at!, focus: s.focus ?? FULL_BODY, sets: sets.get(s.id)! }));
}

export const paintingOf = (def: ShieldDef, t: Training): Painting => paint(def.parts, shieldWorkouts(t));

export type Earned = FinishedShield & { def: ShieldDef; n: number; emblem: Emblem; rim: boolean };

/** Every finished shield of every package, numbered by the day it was finished. */
export function earnedShields(t: Training): Earned[] {
  const workouts = shieldWorkouts(t);
  return shields
    .flatMap((def) => paint(def.parts, workouts).finished.map((f) => ({ ...f, def })))
    .sort((a, b) => a.at.localeCompare(b.at))
    .map((f, i) => ({ ...f, n: i + 1, ...emblemOf(i + 1) }));
}

/** Whether anything is painted or finished: the shelf shows from then on. */
export const hasShields = (t: Training) => {
  const workouts = shieldWorkouts(t);
  return shields.some((def) => {
    const p = paint(def.parts, workouts);
    return p.finished.length > 0 || p.painted.some(Boolean);
  });
};

/** What one workout did: the shield it painted a part of, as it stands right after, or null. */
export function paintedBySession(t: Training, sessionId: string): { def: ShieldDef; painted: boolean[] } | null {
  const workouts = shieldWorkouts(t);
  const at = workouts.findIndex((w) => w.id === sessionId);
  if (at < 0) return null;
  for (const def of shields) {
    const p = paint(def.parts, workouts.slice(0, at + 1));
    if (!p.paintedBy.has(sessionId)) continue;
    // A finished shield starts over, so show it whole.
    const whole = p.finished.at(-1)?.sessionId === sessionId;
    return { def, painted: whole ? def.parts.map(() => true) : p.painted };
  }
  return null;
}

export type ShieldNews = {
  /** Finished shields of every package. */
  earned: Earned[];
  /** The shield the latest gym session painted a part of, or null. */
  latest: ReturnType<typeof paintedBySession>;
};

export function shieldNews(t: Training): ShieldNews {
  const last = finishedSessions(t).at(-1);
  return { earned: earnedShields(t), latest: last ? paintedBySession(t, last.id) : null };
}
