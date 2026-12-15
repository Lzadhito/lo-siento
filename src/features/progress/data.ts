import { list } from "../../data/repo";
import type { Checkin, Profile, Reward } from "../../data/types";
import { completeWeeks, weeks, type WeekCount } from "../../domain/consistency/consistency";
import { countedSessions, readTraining, type Training } from "../session/history";

export type Progress = { training: Training; rewards: Reward[]; checkins: Checkin[]; weeks: WeekCount[]; completeWeeks: number; sessions: number };

export async function readProgress(profile: Profile, now: Date = new Date()): Promise<Progress> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profile.id;
  const [training, rewards, checkins] = await Promise.all([readTraining(profile.id), list("rewards", mine), list("checkins", mine)]);
  const counted = countedSessions(training);
  const w = weeks(counted, profile.sessions_per_week, now);
  return {
    training,
    rewards: rewards.sort((a, b) => a.milestone_type.localeCompare(b.milestone_type) || a.milestone_value - b.milestone_value),
    checkins: checkins.sort((a, b) => a.date.localeCompare(b.date) || a.created_at.localeCompare(b.created_at)),
    weeks: w,
    completeWeeks: completeWeeks(w),
    sessions: counted.length,
  };
}
