import { finishAnswers, type Answers } from "../../domain/onboarding/steps";
import type { Profile } from "../../data/types";
import { makeProfileSchema } from "../profile/profileSchema";
import { saveProfile } from "../profile/profileStore";
import { PATH_REWARD_STEPS } from "../../domain/constants";
import { saveReward } from "../progress/actions";
import { saveWeekPlan } from "../progress/weekPlan";
import { saveScreening } from "../session/actions";
import { clearDraft, savePendingReminder } from "./storage";

/** Full-profile check. Each step shows only the issues for its own fields. */
export const checkAnswers = (a: Answers, now = new Date()) => makeProfileSchema(now.getFullYear()).safeParse(finishAnswers(a).profile);

/**
 * Done: writes the profile, the first screening and this week's plan in one go, then clears the draft.
 * The profile goes last-but-one on purpose: the moment it exists, the app leaves onboarding.
 */
export async function finishOnboarding(a: Answers, now = new Date()): Promise<Profile> {
  const parsed = checkAnswers(a, now);
  if (!parsed.success) throw new Error("Onboarding answers are incomplete");
  const { screening, days, reminderHour, treat } = finishAnswers(a);
  if (reminderHour !== null) savePendingReminder(reminderHour);
  const profile = await saveProfile(parsed.data);
  await saveScreening(profile, screening);
  await saveWeekPlan(profile, days, now);
  await saveReward(profile, "steps", PATH_REWARD_STEPS[0], treat, []);
  clearDraft();
  return profile;
}
