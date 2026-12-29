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

const moves: Record<string, string> = { walk: "Longest walk yet", bike: "Longest ride yet" };
export function win(w: Win): string {
  switch (w.kind) {
    case "level":
      return `Walk level ${w.level} is open: ${w.minutes} minutes`;
    case "longest":
      return `${moves[w.move] ?? `Longest ${findMove(w.move)?.name.toLowerCase() ?? "one"} yet`}: ${w.minutes} minutes`;
    case "load":
      return `${findExercise(w.exercise)?.name ?? "Your lift"}: ${w.kg} kg, your best yet`;
    case "minutes":
      return `${w.minutes} minutes this week`;
    case "week":
      return `${w.count} workouts this week`;
    case "total":
      return w.count === 1 ? "Your first workout" : `${w.count} workouts so far`;
  }
}

export const strengthOffer = "Next quest: light strength, 30 min";
export const strengthYes = "Try it";
export const strengthLater = "Not now";
