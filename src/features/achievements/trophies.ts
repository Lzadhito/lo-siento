import { list, update } from "../../data/repo";
import type { Profile, Trophies } from "../../data/types";
import { ACHIEVEMENTS, unlocked, type Achievement } from "../../domain/achievements/achievements";
import { crownStage } from "../../domain/quest/crown";
import { questSteps } from "../../domain/quest/quest";
import { countedWorkouts, readTraining } from "../session/history";
import { readAchievements } from "./data";

/** Food stays private, also when it earned something (RULES.md "Progress on Profile"). */
const forFriends = (a: Achievement) => a.group !== "food";

/** What a friend's phone shows. Ids a newer app version knows are left out. */
export const earnedOf = (t: Trophies | null | undefined): Achievement[] => ACHIEVEMENTS.filter((a) => forFriends(a) && (t?.achievements ?? []).includes(a.id));

/**
 * FB-083: friends who may see my progress also see my crown and achievements. Both are worked out on the phone, so it
 * saves the outcome on the profile, and only while progress is shared: ids and a number, no dates and nothing ahead.
 * True when something changed.
 */
export async function shareTrophies(profileId: string): Promise<boolean> {
  const profile = (await list("profiles", (p: Profile) => p.id === profileId))[0];
  if (!profile) return false;
  let trophies: Trophies | null = null;
  if (profile.share_progress) {
    const crown = crownStage(questSteps(countedWorkouts(await readTraining(profileId))).steps);
    trophies = { crown, achievements: unlocked((await readAchievements(profile)).all).filter(forFriends).map((a) => a.id) };
  }
  const had = profile.trophies ?? null;
  // Field by field: the server hands the keys back in its own order.
  if (had?.crown === trophies?.crown && had?.achievements.join() === trophies?.achievements.join()) return false;
  await update("profiles", profileId, { trophies });
  return true;
}
