import { classNameOf } from "../../content";
import { pathOf, questSteps, trueWin, type Done, type Path, type Win } from "../../domain/quest/quest";
import { daysBetween, weekStart } from "../../domain/week/week";
import { topLevelDone, walkLevel } from "../../domain/walk/walk";
import { countedSessionRows, countedWalkRows, countedWorkouts, type Training } from "../session/history";

export type Quest = {
  steps: number;
  /** The latest workout was a double step for coming back. */
  doubled: boolean;
  path: Path;
  /** Null before the first workout. */
  win: Win | null;
  /** Level 4 is done and there was no gym session for a week. */
  offerStrength: boolean;
};

/** Everything the path shows, worked out from the person's own rows: offline, private and the same on every phone. */
export function questOf(t: Training, now: Date = new Date()): Quest {
  const counted = countedWorkouts(t);
  const gym = countedSessionRows(t);
  const walks = countedWalkRows(t);
  const history: Done[] = [
    ...gym.map((s): Done => {
      const loads: Record<string, number> = {};
      for (const x of t.sets) if (x.session_id === s.id && x.weight_kg) loads[x.exercise_id] = Math.max(loads[x.exercise_id] ?? 0, x.weight_kg);
      return { at: s.finished_at!, loads };
    }),
    ...t.classes.map((c): Done => ({ at: c.done_at, activity: { name: classNameOf(c), minutes: c.duration_min } })),
    ...walks.map((w): Done => ({ at: w.done_at, walk: { kind: w.class_type, minutes: w.duration_min } })),
  ].sort((a, b) => a.at.localeCompare(b.at));
  const last = history.at(-1);
  const level = walkLevel(t.walks, now);
  const before = last?.walk ? walkLevel(t.walks.filter((w) => w.done_at < last.at), now) : level;
  const inWeek = (at: string) => last !== undefined && weekStart(at) === weekStart(last.at);
  const lastGym = gym.at(-1)?.finished_at;
  return {
    ...questSteps(counted),
    path: pathOf(questSteps(counted).steps),
    win: last
      ? trueWin({
          history,
          opened: level.level > before.level ? { level: level.level, minutes: level.minutes } : null,
          weekCount: counted.filter(inWeek).length,
          weekMinutes: t.walks.filter((w) => inWeek(w.done_at)).reduce((n, w) => n + w.duration_min, 0),
          total: counted.length,
        })
      : null,
    offerStrength: topLevelDone(level) && (!lastGym || daysBetween(lastGym, now) >= 7),
  };
}
