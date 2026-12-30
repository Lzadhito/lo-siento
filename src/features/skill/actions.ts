import { clock, create, softDelete, update } from "../../data/repo";
import type { Profile, SkillQuestRow } from "../../data/types";
import { trackEvent } from "../../app/analytics";
import { passTest, toggleUsed } from "../../domain/skill/skill";
import type { SkillQuest } from "../../content/skill-quests";

export async function startQuest(profile: Profile, quest: SkillQuest) {
  await create("skill_quests", { profile_id: profile.id, quest_id: quest.id, started_at: clock.now(), tests_passed: 0, unlocked_at: null, used_days: [] });
  trackEvent("skill_quest_started");
}

export async function passSkillTest(quest: SkillQuest, row: SkillQuestRow) {
  await update("skill_quests", row.id, passTest(quest, row, clock.now()));
  trackEvent("skill_test_passed");
}

export async function toggleSkillUsed(row: SkillQuestRow, now: Date = new Date()) {
  const used_days = toggleUsed(row.used_days, now);
  await update("skill_quests", row.id, { used_days });
  if (used_days.length > row.used_days.length) trackEvent("skill_used");
}

export const stopSkillQuest = (row: SkillQuestRow) => softDelete("skill_quests", row.id);
