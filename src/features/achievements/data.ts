import { list } from "../../data/repo";
import type { Profile, Reward } from "../../data/types";
import { buildEvents, statuses, type Status } from "../../domain/achievements/achievements";
import { weeks } from "../../domain/consistency/consistency";
import { countedSessionRows, countedWalkRows, countedWorkouts, readTraining } from "../session/history";

export type AchievementsData = { all: Status[]; rewards: Reward[] };

/** Worked out from the person's own rows on the phone, so it works offline and never leaves the device (rules 1 and 2). */
export async function readAchievements(profile: Profile, now: Date = new Date()): Promise<AchievementsData> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profile.id;
  const [training, logs, rewards, skills] = await Promise.all([readTraining(profile.id), list("food_logs", mine), list("rewards", mine), list("skill_quests", mine)]);
  const counted = countedSessionRows(training);
  const w = weeks(countedWorkouts(training), profile.sessions_per_week, now);
  const events = buildEvents({
    sessions: counted.map((s) => ({ id: s.id, finished_at: s.finished_at!, variant: s.variant })),
    classTimes: [...training.classes, ...countedWalkRows(training)].map((c) => c.done_at),
    sets: training.sets,
    completeWeeks: w.filter((x) => x.complete).map((x) => x.week),
    foodEatenAt: logs.map((l) => l.eaten_at),
    skillCarry: skills.flatMap((s) => (s.quest_id === "carry-child" && s.unlocked_at ? [s.unlocked_at] : [])),
  });
  // A skill shows once it is unlocked, never as something ahead: not everyone has a child to carry.
  return { all: statuses(events).filter((x) => x.group !== "skills" || x.unlockedAt !== null), rewards };
}
