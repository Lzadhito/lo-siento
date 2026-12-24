import type { BodyPart, ClassProblem, ClassSuggestion, Effort } from "../../domain/classes/classes";
import { classNameOf, findFocus } from "../../content";
import { CLASS_MAX_MINUTES, CLASS_MIN_MINUTES } from "../../domain/constants";

// FB-026. Casual and short; a class is a workout, never "instead of the real thing" (CLAUDE.md rule 3).
export const didClass = "Did a class instead?";
export const addClass = "Add a class";
export const logTitle = "Log a class";
export const editTitle = "Edit class";
export const save = "Save";
export const logged = "Class logged. Counts for your week.";
export const updated = "Class updated.";
export const removed = "Class removed.";
export const remove = "Delete";
export const removeConfirm = "Tap again to delete";

export const typeQuestion = "Which class?";
export const nameLabel = "Class name";
export const durationQuestion = "How long?";
export const minutesLabel = "Minutes";
export const effortQuestion = "How hard was it?";
export const partsQuestion = "What did it work?";
export const dayQuestion = "When?";

export const partNames: Record<BodyPart, string> = { legs: "Legs", upper: "Upper body", core: "Core", full: "Full body" };
export const effortNames: Record<Effort, string> = { easy: "Easy", solid: "Solid", hard: "Hard" };

/** What is still needed, shown next to a Save button that is off. */
export const hints: Record<ClassProblem, string> = {
  type: "Pick your class first.",
  name: "Give your class a name.",
  duration: `Minutes: ${CLASS_MIN_MINUTES} to ${CLASS_MAX_MINUTES}.`,
  effort: "Pick how hard it was.",
  parts: "Pick what it worked.",
  day: "Pick today or yesterday.",
};

export const dayName = (ago: number, day: string) =>
  ago === 0 ? "Today" : ago === 1 ? "Yesterday" : new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: "UTC" });

export const details = (c: { duration_min: number; effort: Effort; body_parts: BodyPart[] }) =>
  `${c.duration_min} min · ${effortNames[c.effort]} · ${c.body_parts.map((p) => partNames[p]).join(", ")}`;

const when = (ago: number) => (ago === 0 ? "today" : ago === 1 ? "yesterday" : `${ago} days ago`);

/** "Muay Thai worked your legs yesterday. Upper body is a good pick today." */
export function suggestion(s: ClassSuggestion<{ class_type: string; custom_name: string | null }>, newestAgo: number): string {
  const worked = s.worked.map((p) => partNames[p].toLowerCase()).join(" and ");
  const first = s.classes.length === 1 ? `${classNameOf(s.classes[0]!)} worked your ${worked} ${when(newestAgo)}.` : `Your last classes worked your ${worked}.`;
  const pick = s.pick === "short" ? "The 30-minute version" : findFocus(s.pick)!.name;
  return `${first} ${pick} is a good pick today.`;
}
