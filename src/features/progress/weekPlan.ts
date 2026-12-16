import { create, list, update } from "../../data/repo";
import type { Profile, WeekPlan } from "../../data/types";
import { weekStart } from "../../domain/week/week";

/** This week's plan, if the person made one. */
export async function readWeekPlan(profile: Profile, now: Date | string = new Date()): Promise<WeekPlan | null> {
  const week = weekStart(now);
  const rows = await list("week_plans", (r) => r.profile_id === profile.id && r.week === week);
  return rows.sort((a, b) => b.updated_at.localeCompare(a.updated_at))[0] ?? null;
}

export async function saveWeekPlan(profile: Profile, days: number[], now: Date | string = new Date()): Promise<WeekPlan> {
  const current = await readWeekPlan(profile, now);
  if (current) return update("week_plans", current.id, { days });
  return create("week_plans", { profile_id: profile.id, week: weekStart(now), days });
}
