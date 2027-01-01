import type { CatchUp } from "../../domain/week/catchUp";

const names = { upper: "Upper body", legs: "Legs & glutes" } as const;

/** FB-039: why the recommendation changed. Looks forward only: nothing about workouts that didn't happen (rule 3). */
export function catchUpNote(c: CatchUp | null, extraSets: boolean): string | null {
  if (!c || (!c.pick && !extraSets)) return null;
  const extra = extraSets ? " One extra set on the main lifts." : "";
  if (!c.pick) return `Last day of this week, so today covers your whole body.${extra}`;
  if (c.days === 1) return `Last day of this week, so today is ${names[c.pick]}.${extra}`;
  return `${c.days} days left this week: ${names[c.pick]} today, ${names[c.pick === "upper" ? "legs" : "upper"]} next.${extra}`;
}

/** FB-052: Today opens on what was picked after the last workout. */
export const pickedNote = (focus: string) => `You picked ${focus} after your last workout.`;
export const tuneNext = "Tune next workout";
export const backHome = "Back home";
export const undoFinish = "Not done yet? Reopen workout";
export const share = "Share";
export const tooEasyAsk = "Anything feel too easy?";
export const weakAsk = "Any muscle still feel weak?";
export const trainNextAsk = "What do you want to train next?";
export const oneMoreSet = "one more set";
