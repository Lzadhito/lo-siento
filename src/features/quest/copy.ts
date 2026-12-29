import { findExercise, findMove } from "../../content";
import type { Win } from "../../domain/quest/quest";

// FB-048. True and short; never a drop, a gap or a comparison (CLAUDE.md rule 3).
export const step = (at: number, of: number) => `Step ${at} of ${of}`;
export const firstCrown = "First crown: 1 workout";
export const pathsDone = (n: number) => (n === 1 ? "1 path finished" : `${n} paths finished`);
export const toStop = (left: number) => `${left} more to the next stop`;
export const toReward = (left: number, text: string) => `${left} more to: ${text}`;
export const addReward = "Pick a treat";

export const momentTitle = (at: number) => `Step ${at}!`;
export const pathDone = "Path finished!";
export const welcomeBack = "Good to see you! Double step.";

export const newCrown = "New crown!";
export const toCrown = (left: number) => `${left} more to the next crown`;

const moves: Record<string, string> = { walk: "Longest walk yet", bike: "Longest ride yet" };
const workouts = (n: number) => (n === 1 ? "1 workout" : `${n} workouts`);
/** The one true win: what it is about, the big part, and a short line under it. */
export function win(w: Win): { about: string; big: string; note?: string } {
  switch (w.kind) {
    case "level":
      return { about: "New walk open", big: `${w.minutes} min`, note: `Walk level ${w.level}` };
    case "longest":
      return { about: moves[w.move] ?? `Longest ${findMove(w.move)?.name.toLowerCase() ?? "one"} yet`, big: `${w.minutes} min` };
    case "load":
      return { about: findExercise(w.exercise)?.name ?? "Your lift", big: `${w.kg} kg`, note: "Your best yet" };
    case "minutes":
      return { about: "Moving this week", big: `${w.minutes} min` };
    case "activity":
      return { about: w.name, big: `${w.minutes} min`, note: "Done!" };
    case "week":
      return { about: "This week", big: workouts(w.count) };
    case "total":
      return w.count === 1 ? { about: "Your first", big: "1 workout" } : { about: "So far", big: workouts(w.count) };
  }
}

export const strengthOffer = "Next quest: light strength, 30 min";
export const strengthYes = "Try it";
export const strengthLater = "Not now";
