import { list } from "../../data/repo";
import type { SkillQuestRow } from "../../data/types";
import { findSkillQuest, type SkillQuest } from "../../content/skill-quests";
import { skillProgress, type SkillProgress } from "../../domain/skill/skill";
import { localDate } from "../../domain/week/week";
import { countedWorkouts, readTraining, sessionCheck, type Training } from "../session/history";

export type ActiveSkill = { quest: SkillQuest; row: SkillQuestRow; progress: SkillProgress };

/** The person's quest, if they picked one this version knows. Worked out on the phone, so it works offline. */
export function activeSkill(rows: readonly SkillQuestRow[], training: Training): ActiveSkill | null {
  for (const row of [...rows].sort((a, b) => a.started_at.localeCompare(b.started_at))) {
    const quest = findSkillQuest(row.quest_id);
    if (quest) return { quest, row, progress: skillProgress(quest, countedWorkouts(training), row) };
  }
  return null;
}

export const skillRows = (profileId: string) => list("skill_quests", (r) => r.profile_id === profileId);

/** Today's quick check named something that hurts, so the test waits. */
export const hurtsToday = (t: Training, now: Date = new Date()) =>
  t.sessions
    .filter((s) => localDate(s.started_at) === localDate(now))
    .some((s) => {
      const c = sessionCheck(t, s);
      return c.back || c.knee !== "none" || c.hand !== "none";
    });

export type SkillData = { active: ActiveSkill | null; hurts: boolean };

export async function readSkill(profileId: string): Promise<SkillData> {
  const [rows, training] = await Promise.all([skillRows(profileId), readTraining(profileId)]);
  return { active: activeSkill(rows, training), hurts: hurtsToday(training) };
}
