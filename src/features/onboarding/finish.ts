import { finishAnswers, type Answers } from "../../domain/onboarding/answers";
import type { Profile } from "../../data/types";
import { makeProfileSchema } from "../profile/profileSchema";
import { saveProfile } from "../profile/profileStore";
import { update } from "../../data/repo";
import { PATH_REWARD_STEPS } from "../../domain/constants";
import { saveReward } from "../progress/actions";
import { saveWeekPlan } from "../progress/weekPlan";
import { saveScreening } from "../session/actions";
import { clearDraft, savePendingReminder } from "./storage";

/** Full-profile check, with the same rules as the profile form. */
export const checkAnswers = (a: Answers, now = new Date()) => makeProfileSchema(now.getFullYear()).safeParse(finishAnswers(a).profile);

/**
 * Writes the profile, the first screening and this week's plan in one go, then clears the draft.
 * The profile goes last-but-one on purpose: the moment it exists, the app leaves onboarding.
 */
export async function finishOnboarding(a: Answers, now = new Date()): Promise<Profile> {
  const parsed = checkAnswers(a, now);
  if (!parsed.success) throw new Error("Onboarding answers are incomplete");
  const { screening, days, reminderHour, treat } = finishAnswers(a);
  if (reminderHour !== null) savePendingReminder(reminderHour);
  const saved = await saveProfile(parsed.data);
  // The avatar is not part of the profile form, so it is set right after the profile exists (FB-051).
  const profile = await update("profiles", saved.id, { avatar: finishAnswers(a).avatar });
  await saveScreening(profile, screening);
  // No fixed days: no plan, and Home suggests the next good day instead.
  if (days.length > 0) await saveWeekPlan(profile, days, now);
  await saveReward(profile, "steps", PATH_REWARD_STEPS[0], treat, []);
  clearDraft();
  return profile;
}
