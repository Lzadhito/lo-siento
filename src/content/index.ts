import { z } from "zod";
import { exercises as rawExercises } from "./exercises";
import { foods as rawFoods } from "./foods";
import { machines as rawMachines } from "./machines";
import { programs as rawPrograms, sessionOrder as rawSessionOrder } from "./programs";
import { replacements as rawReplacements } from "./replacements";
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

export * from "./schemas";
