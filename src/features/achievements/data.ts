import { list } from "../../data/repo";
import type { Profile, Reward } from "../../data/types";
import { buildEvents, statuses, type Events, type Status } from "../../domain/achievements/achievements";
import { weeks } from "../../domain/consistency/consistency";
import { countedSessionRows, countedWalkRows, countedWorkouts, readTraining, type Training } from "../session/history";

export type AchievementsData = { all: Status[]; rewards: Reward[] };

/** The events achievements count, from training and whatever food and skills are passed. */
export function eventsOf(training: Training, target: number, now: Date, foodEatenAt: string[] = [], skillCarry: string[] = []): Events {
  const counted = countedSessionRows(training);
  const w = weeks(countedWorkouts(training), target, now);
  return buildEvents({
    sessions: counted.map((s) => ({ id: s.id, finished_at: s.finished_at!, variant: s.variant })),
    classTimes: [...training.classes, ...countedWalkRows(training)].map((c) => c.done_at),
    sets: training.sets,
    completeWeeks: w.filter((x) => x.complete).map((x) => x.week),
    foodEatenAt,
    skillCarry,
  });
}

/** Worked out from the person's own rows on the phone, so it works offline and never leaves the device (rules 1 and 2). */
export async function readAchievements(profile: Profile, now: Date = new Date()): Promise<AchievementsData> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profile.id;
  const [training, logs, rewards, skills] = await Promise.all([readTraining(profile.id), list("food_logs", mine), list("rewards", mine), list("skill_quests", mine)]);
  const events = eventsOf(training, profile.sessions_per_week, now, logs.map((l) => l.eaten_at), skills.flatMap((s) => (s.quest_id === "carry-child" && s.unlocked_at ? [s.unlocked_at] : [])));
  // A skill shows once it is unlocked, never as something ahead: not everyone has a child to carry.
  return { all: statuses(events).filter((x) => x.group !== "skills" || x.unlockedAt !== null), rewards };
}
