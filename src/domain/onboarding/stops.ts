import type { Answers } from "./answers";

/** FB-076: the four stops on the road to the throne, in order. */
export const STOPS = ["who", "body", "plan", "bag"] as const;
export type StopId = (typeof STOPS)[number];
export type StopState = "done" | "here" | "ahead";

const REQUIRED: Partial<Record<StopId, readonly string[]>> = { who: ["display_name", "birth_year"], body: ["height_cm", "weight_kg", "sex"], plan: ["side_quests"] };

/**
 * Where the avatar stands and which stops have a flag. `wrong` holds the questions that still need a valid answer.
 * The last stop is optional: one answer finishes it, and leaving it empty never holds up the button.
 */
export function walkRoad(a: Answers, wrong: ReadonlySet<string>): { stops: Record<StopId, StopState>; atThrone: boolean } {
  const done: Record<StopId, boolean> = {
    who: !REQUIRED.who!.some((q) => wrong.has(q)),
    body: !REQUIRED.body!.some((q) => wrong.has(q)),
    plan: !REQUIRED.plan!.some((q) => wrong.has(q)),
    bag: a.remind_hour != null || !!a.treat?.trim(),
  };
  const here = STOPS.find((s) => !done[s]);
  const state = (s: StopId): StopState => (done[s] ? "done" : s === here ? "here" : "ahead");
  return { stops: { who: state("who"), body: state("body"), plan: state("plan"), bag: state("bag") }, atThrone: !here };
}
