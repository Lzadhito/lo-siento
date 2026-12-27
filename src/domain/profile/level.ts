import { RECOMMENDED_TIER } from "../constants";

/**
 * FB-003: workout levels. A level picks the starting-load column (tier) and the volume of the first week.
 * It never changes which exercises are in A and B. Names avoid a ranking feel (rule 3).
 */
export const LEVELS = [
  {
    id: "starting",
    label: "Just starting",
    why: "Lighter starting weights, 2 sets in your first week. Good if you're new or coming back.",
    short: "Lighter weights, 2 sets in week one.",
    tier: "tier_2",
    fullSetsFromStart: false,
  },
  {
    id: "steady",
    label: "Getting steady",
    why: "Bigger starting weights, 2 sets in your first week. Good if you've trained a bit before.",
    short: "Bigger weights, 2 sets in week one.",
    tier: "tier_1",
    fullSetsFromStart: false,
  },
  {
    id: "strong",
    label: "Going strong",
    why: "Bigger starting weights, 3 sets from day one. For regular gym-goers.",
    short: "Bigger weights, 3 sets from day one.",
    tier: "tier_1",
    fullSetsFromStart: true,
  },
] as const;

export type Level = (typeof LEVELS)[number];
export type LevelId = Level["id"];

export const isLevelId = (v: unknown): v is LevelId => LEVELS.some((l) => l.id === v);

/** A profile saved before levels has only a tier: heavier column reads as "Getting steady", lighter as "Just starting". */
export function levelOf(p: { level?: string | null; tier?: string | null }): Level {
  const byId = LEVELS.find((l) => l.id === p.level);
  if (byId) return byId;
  return p.tier === "tier_1" ? LEVELS[1] : LEVELS[0];
}

/** Same recommendation as the starting weights before levels: the gentlest level with the recommended tier. */
export function recommendLevel(sex: "M" | "F"): LevelId {
  return LEVELS.find((l) => l.tier === RECOMMENDED_TIER[sex])!.id;
}
