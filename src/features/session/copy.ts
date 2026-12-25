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
