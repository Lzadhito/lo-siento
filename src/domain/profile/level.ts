import { RECOMMENDED_TIER } from "../constants";

/**
 * FB-003: workout levels. A level picks the starting-load column (tier) and the volume of the first week.
 * It never changes which exercises are in the program (CLAUDE.md rule 5). Names avoid a ranking feel (rule 3).
 */
export const LEVELS = [
  {
    id: "starting",
    label: "Just starting",
    why: "Lighter starting weights, 2 sets in your first week. Good if you're new or coming back.",
    tier: "tier_2",
    fullSetsFromStart: false,
    experienced: false,
  },
  {
    id: "steady",
    label: "Getting steady",
    why: "Bigger starting weights, 2 sets in your first week. Good if you've trained a bit before.",
    tier: "tier_1",
    fullSetsFromStart: false,
    experienced: false,
  },
  {
    id: "strong",
    label: "Going strong",
    why: "Bigger starting weights, 3 sets from day one, rowing warm-up on. For regular gym-goers.",
    tier: "tier_1",
    fullSetsFromStart: true,
    experienced: true,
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
