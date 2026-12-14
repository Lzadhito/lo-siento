import { RECOMMENDED_TIER } from "../constants";

export const TIERS = [
  { id: "tier_1", label: "Heavier start", why: "Bigger starting weights. The app adjusts after your first sets." },
  { id: "tier_2", label: "Lighter start", why: "Smaller starting weights. Good if you're new or coming back." },
] as const;

export type TierId = (typeof TIERS)[number]["id"];

export function recommendTier(sex: "M" | "F"): TierId {
  return RECOMMENDED_TIER[sex];
}
