import { create, list, update } from "../../data/repo";
import type { Profile, WeekPlan } from "../../data/types";
import { weekStart } from "../../domain/week/week";

/** The days picked for reminders: the latest pick up to this week, so it repeats until changed (FB-100). */
export async function readReminderDays(profile: Profile, now: Date | string = new Date()): Promise<number[]> {
  const week = weekStart(now);
  const rows = await list("week_plans", (r) => r.profile_id === profile.id && r.week <= week);
  return rows.sort((a, b) => b.week.localeCompare(a.week) || b.updated_at.localeCompare(a.updated_at))[0]?.days ?? [];
}

/** This week's own row, if there is one. */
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
