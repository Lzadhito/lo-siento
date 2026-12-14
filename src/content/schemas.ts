import { z } from "zod";

const id = z.string().regex(/^[a-z0-9_]+$/, "use lowercase letters, digits and underscores");
const text = z.string().min(1);

export const exerciseKinds = ["warmup", "core", "load", "cardio"] as const;

export const ExerciseSchema = z
  .strictObject({
    id,
    name: text,
    kind: z.enum(exerciseKinds),
    /** Movement pattern (squat, hinge, ...). Null for warm-up, core and cardio. */
    pattern: text.nullable(),
    machine_id: id.nullable(),
    /** Short technique points. */
    cues: z.array(text),
    /** The "why this exercise" line shown in the app. */
    why: text.nullable(),
  })
  .refine((e) => e.kind !== "load" || (e.cues.length > 0 && e.why !== null), {
    message: "a load exercise needs cues and a why line",
  });

const startKg = z.number().nonnegative().nullable();

export const ProgramItemSchema = z.strictObject({
  exercise_id: id,
  /** Starting load per person. Null means no load. */
  start_kg: z.strictObject({ dito: startKg, partner: startKg }),
  reps: z.strictObject({ min: z.number().int().positive(), max: z.number().int().positive() }).nullable(),
  seconds: z.number().int().positive().nullable(),
  note: text.nullable(),
});

export const ProgramSchema = z.strictObject({
  id: z.enum(["A", "B"]),
  items: z.array(ProgramItemSchema).min(1),
});

export const SessionOrderSchema = z.strictObject({
  warmup_minutes: z.number().positive(),
  warmup_exercise_id: id,
  core: z.strictObject({
    exercise_ids: z.array(id).min(1),
    rounds: z.number().int().positive(),
    hold_seconds: z.number().int().positive(),
  }),
  cardio: z.strictObject({
    exercise_id: id,
    minutes: z.strictObject({ min: z.number().positive(), max: z.number().positive() }),
  }),
});

export const bodyGroups = ["legs", "chest", "back", "shoulders", "cardio"] as const;

export const MachineSchema = z.strictObject({
  id,
  name_id: text,
  aliases: z.array(text),
  body_group: z.enum(bodyGroups),
  image: text.nullable(),
  exercise_ids: z.array(id),
});

export const ReplacementSchema = z.strictObject({
  id,
  name: text,
  pattern: text,
  muscles: z.array(text).min(1),
  machine_id: id.nullable(),
  /** Only back-friendly replacements may exist (CLAUDE.md rule 5). */
  back_friendly: z.literal(true),
  knee_friendly: z.boolean(),
  cues: z.array(text).min(1),
  media: text.nullable(),
});

export const foodPlaces = ["warteg", "minimarket", "kaki_lima", "padang", "ojol", "rumah"] as const;

export const FoodSchema = z
  .strictObject({
    id,
    name: text,
    place: z.enum(foodPlaces),
    portion: text,
    grams: z.number().positive(),
    kcal: z.number().nonnegative(),
    protein_g: z.number().nonnegative(),
    price_idr: z.number().nonnegative().nullable(),
    lighter_version: text.nullable(),
    /** TKPI entry or product label. Null when unknown. */
    source: text.nullable(),
    verified: z.boolean(),
  })
  // CLAUDE.md rule 7: never present an unsourced number as verified.
  .refine((f) => f.source !== null || f.verified === false, {
    message: "a food without a source must be marked verified: false",
    path: ["verified"],
  });

export type Exercise = z.infer<typeof ExerciseSchema>;
export type Program = z.infer<typeof ProgramSchema>;
export type SessionOrder = z.infer<typeof SessionOrderSchema>;
export type Machine = z.infer<typeof MachineSchema>;
export type Replacement = z.infer<typeof ReplacementSchema>;
export type Food = z.infer<typeof FoodSchema>;
