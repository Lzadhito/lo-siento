import { create, softDelete, update } from "../../data/repo";
import type { Checkin, Profile, Reward } from "../../data/types";
import { localDate } from "../../domain/week/week";

export type MilestoneType = "weeks" | "sessions" | "steps";

/** Creates or edits the reward for a milestone. Empty text removes it. Private unless shared later (CLAUDE.md rule 1). */
export async function saveReward(profile: Profile, type: MilestoneType, value: number, text: string, existing: Reward[]): Promise<void> {
  const same = existing.find((r) => r.milestone_type === type && r.milestone_value === value);
  const clean = text.trim();
  if (same && !clean) return void (await softDelete("rewards", same.id));
  if (!clean) return;
  if (same) await update("rewards", same.id, { text: clean });
  else await create("rewards", { profile_id: profile.id, milestone_type: type, milestone_value: value, text: clean, shared: false, claimed_at: null });
}

export const claimReward = (r: Reward) => update("rewards", r.id, { claimed_at: new Date().toISOString() });

export type Baseline = { child: number; sleep: number; back: number; stairs: number };

export function saveCheckin(profile: Profile, answers: Baseline): Promise<Checkin> {
  return create("checkins", { profile_id: profile.id, date: localDate(new Date()), answers, photo_path: null });
}

export const setShareButton = (profile: Profile, on: boolean) => update("profiles", profile.id, { share_button: on });
