import type { Group } from "../../domain/achievements/achievements";

// Warm and short. Locked ones are "ahead", never "missing" (rule 3).
export const title = "Achievements";
export const intro = "Unlocked by showing up. Nothing here can be lost.";
export const count = (got: number, all: number) => `${got} of ${all} unlocked`;
export const groups: Record<Group, string> = { training: "Training", weeks: "Weeks", food: "Food" };
export const ahead = (have: number, n: number) => `${have} of ${n}`;
export const unlockedOn = (iso: string) =>
  `Unlocked ${new Date(iso.length === 10 ? `${iso}T05:00:00Z` : iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "Asia/Jakarta" })}`;
export const momentHeading = (n: number) => (n === 1 ? "Unlocked!" : `${n} unlocked!`);
export const yourReward = "Your reward for this";
export const claim = "Claimed";
export const nice = "Nice!";
export const seeAll = "See all";
export const homeCard = "Achievements";
