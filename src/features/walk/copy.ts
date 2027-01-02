import { WALK_COUNTS_MINUTES } from "../../domain/constants";
import type { Effort } from "../../domain/classes/classes";
import type { WalkLevel } from "../../domain/walk/walk";

// FB-048. Short, and mostly numbers. Nothing about missing or going down (CLAUDE.md rule 3).
export const resume = "Back to your walk";
export const title = (l: WalkLevel) => `${l.minutes} min walk`;
export const howLong = "How long?";
export const phase = { warmup: "Warm up", brisk: "Brisk", cooldown: "Cool down" } as const;
export const brisk = "Brisk: you can talk, not sing.";
export const stop = "Chest pain, dizzy or short of breath? Stop and rest. Sore knee? Keep it flat and easy.";
export const start = "Start";
export const already = "Already done? Log it";
export const finish = "Finish";
export const keepGoing = "Keep going";
export const leave = "Leave it";
/** Shown after one tap on Leave it while the timer runs. */
export const leaveConfirm = "Tap again, nothing is saved";
export const early = "Good start. From 10 minutes you can save it.";
export const counts = "Counts as a workout ✓";
export const bonus = "Done! The rest is bonus.";
export const saveCardio = "Did cardio? Save it";

export const logTitle = "Log a walk";
export const editTitle = "Edit";
export const kindQuestion = "What did you do?";
export const feelQuestion = "How did it feel?";
export const dayQuestion = "When?";
export const save = "Save";
export const feels: Record<Effort, string> = { easy: "Easy", solid: "Good", hard: "Tough" };

export const removed = "Deleted.";
export const updated = "Updated.";
/** The day already counts; the reward moment says the rest. */
export const savedPlain = "Saved.";
/** Not a workout yet: what's left today. */
export const saved = (dayMinutes: number) => `Saved. ${WALK_COUNTS_MINUTES - dayMinutes} more minutes makes it a workout.`;
export const details = (w: { duration_min: number; effort: Effort }) => `${w.duration_min} min · ${feels[w.effort]}`;
