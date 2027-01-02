import { z } from "zod";
import { patternFocus } from "./focus";
import { exercises as rawExercises } from "./exercises";
import { foods as rawFoods, homeMenus, plateGuide, wartegPacks, wartegTips } from "./foods";
import { machines as rawMachines } from "./machines";
import { programs as rawPrograms, sessionOrder as rawSessionOrder } from "./programs";
import { programSwaps, replacements as rawReplacements } from "./replacements";
import {
  ExerciseSchema,
  FoodSchema,
  MachineSchema,
  ProgramSchema,
  ReplacementSchema,
  SessionOrderSchema,
} from "./schemas";

// Everything is parsed once at import. Bad content throws here, and the content tests catch it before shipping.
export const exercises = z.array(ExerciseSchema).parse(rawExercises);
export const programs = z.array(ProgramSchema).parse(rawPrograms);
export const sessionOrder = SessionOrderSchema.parse(rawSessionOrder);
export const machines = z.array(MachineSchema).parse(rawMachines);
export const replacements = z.array(ReplacementSchema).parse(rawReplacements);
export const foods = z.array(FoodSchema).parse(rawFoods);
export { programSwaps, homeMenus, plateGuide, wartegPacks, wartegTips };

/** Replacements as exercises, so the session, logging and finish logic treat them the same. */
export const replacementExercises: z.infer<typeof ExerciseSchema>[] = replacements.map((r) => ({
  id: r.id,
  name: r.name,
  kind: "load",
  pattern: r.pattern,
  machine_id: r.machine_id,
  cues: r.cues,
  why: r.why,
  // The quick check's safety flags must survive, or a swap could offer what a sore back or hand rules out.
  ...(r.uses_hands ? { uses_hands: r.uses_hands } : {}),
  ...(r.knee_heavy ? { knee_heavy: r.knee_heavy } : {}),
  ...(r.loads_back ? { loads_back: r.loads_back } : {}),
  ...(r.back_friendly ? {} : { heavy_back: true as const }),
  ...(r.barbell ? { barbell: r.barbell } : {}),
}));
export const allExercises = [...exercises, ...replacementExercises];
const exerciseById = new Map(allExercises.map((e) => [e.id, e]));
export const findExercise = (id: string) => exerciseById.get(id);

export * from "./schemas";
export { exerciseMedia, photosFor, mediaCredit, drawingCredit, type ExercisePhotos } from "./media";
export { patternFocus } from "./focus";
export { slotVariants } from "./variants";
export { coreBundles, type CoreBundle } from "./core-bundles";
/** The muscles an exercise mostly works (FB-014), or null for warm-up, core and cardio. */
export const focusFor = (e: { pattern: string | null }) => (e.pattern ? (patternFocus[e.pattern] ?? null) : null);
export { focusSessions, focusIds, bodyPartFocus, isFocusId, findFocus as findFocusDay, type FocusId, type FocusSession, type FocusItem } from "./focus-sessions";
export { packages, customPackage, CUSTOM_MAX_DAYS, fullBody, findPackage, packageOf, findFocus, type WorkoutPackage, type PackageSession } from "./packages";
export { guideline } from "./guideline";
export { classTypes, findClassType, moveTypes, findMove, classNameOf, activities, WORKOUT, OTHER_CLASS, type ClassType } from "./class-types";
export { sideQuests, questsOf, wantsGym, toggleQuest, activitiesFor, questAction, type SideQuest } from "./side-quests";
