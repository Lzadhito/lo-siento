import { z } from "zod";

const id = z.string().regex(/^[a-z0-9_]+$/, "use lowercase letters, digits and underscores");
const text = z.string().min(1);

/** A starting load in kg, or bodyweight (no added load). */
export const StartLoadSchema = z.union([z.number().nonnegative(), z.literal("bodyweight")]);

/** Tiers are load columns, not people. More tiers can be added without schema changes (FB-003). */
export const TierIdSchema = z.string().regex(/^tier_\d+$/, "use tier_1, tier_2, ...");

export const TargetSchema = z
  .strictObject({
    reps: z.strictObject({ min: z.number().int().positive(), max: z.number().int().positive() }).nullable(),
    seconds: z.number().int().positive().nullable(),
    /** A carry or one-sided hold: the load or time is per hand or per side. */
    per: z.enum(["side", "hand"]).nullable(),
  })
  .refine((t) => (t.reps === null) !== (t.seconds === null), {
    message: "a target is either reps or seconds, not both or neither",
  });

export const exerciseKinds = ["warmup", "core", "load", "cardio", "cooldown"] as const;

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
    /** Hard on the knees: hidden while knee mode is on (docs/RULES.md, filtering in CP02). */
    knee_heavy: z.literal(true).optional(),
    /** Grips a handle or weight, or leans on the hands: left out while a hand hurts (quick check). */
    uses_hands: z.literal(true).optional(),
    /** Loads the spine standing, unsupported or overhead: left out while the back hurts (quick check). */
    loads_back: z.literal(true).optional(),
    /** Not back-safe (squat, deadlift...): anyone can pick it, and it carries a "Not safe for back pain" chip (RULES.md "Barbell"). */
    heavy_back: z.literal(true).optional(),
    /** Done with a barbell. Decides the weight step, and says the bar is counted in the weight. */
    barbell: z.literal(true).optional(),
    /** For a load exercise that is in neither A nor B, which carry these themselves (FB-068). */
    start_load: z.record(TierIdSchema, StartLoadSchema).optional(),
    target: TargetSchema.optional(),
  })
  .refine((e) => e.kind !== "load" || (e.cues.length > 0 && e.why !== null), {
    message: "a load exercise needs cues and a why line",
  });

/**
 * A choice point: one recommended value, the other valid options, and a short reason.
 * Every option comes from docs/CONTENT.md. `assumption` flags a pick that is not from a source yet.
 */
export function choice<T extends z.ZodType>(item: T) {
  return z
    .strictObject({
      recommended: item,
      options: z.array(item).min(1),
      why: text,
      assumption: z.literal(true).optional(),
    })
    .refine(
      (c) => {
        // Zod can't narrow a generic object's keys, so read the two fields plainly.
        const { recommended, options } = c as unknown as { recommended: unknown; options: unknown[] };
        return options.some((o) => JSON.stringify(o) === JSON.stringify(recommended));
      },
      {
        message: "the recommended value must be one of the options",
        path: ["recommended"],
      },
    );
}

export type Choice<T> = { recommended: T; options: T[]; why: string; assumption?: true };

export const ProgramItemSchema = z.strictObject({
  /** One exercise, or a choice of exercises for this slot. */
  exercise: z.union([id, choice(id)]),
  /** Starting load per tier. */
  start_load: z.record(TierIdSchema, z.union([StartLoadSchema, choice(StartLoadSchema)])),
  target: TargetSchema,
  /** Fewer sets than the main moves: 2 for the small ones. Left out, the day's own count. */
  sets: z.number().int().positive().optional(),
});

export const ProgramSchema = z.strictObject({
  id: z.enum(["A", "B"]),
  items: z.array(ProgramItemSchema).min(1),
});

export const SessionOrderSchema = z.strictObject({
  warmup_minutes: z.number().positive(),
  warmup: choice(id),
  core: z.strictObject({
    exercise_ids: z.array(id).min(1),
    rounds: z.number().int().positive(),
    hold_seconds: z.number().int().positive(),
  }),
  /** FB-018: optional, after cardio. */
  cooldown: z.strictObject({ exercise_ids: z.array(id).min(1) }),
  cardio: z.strictObject({
    exercise_id: id,
    minutes: z.strictObject({ min: z.number().positive(), max: z.number().positive() }),
  }),
});

export const bodyGroups = ["legs", "chest", "back", "shoulders", "arms", "cardio"] as const;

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
  /** Program exercises this can stand in for. */
  replaces: z.array(id).min(1),
  pattern: text,
  /** The "why" line shown when it is picked. */
  why: text,
  muscles: z.array(text).min(1),
  machine_id: id.nullable(),
  /** False for moves that aren't back-safe: shown with a chip that says so (CLAUDE.md rule 5). */
  back_friendly: z.boolean(),
  /** Done with a barbell. */
  barbell: z.literal(true).optional(),
  knee_friendly: z.boolean(),
  /** One leg does the work: gives way to the bodyweight squat to bench while knee mode is on (docs/RULES.md "Knees"). */
  knee_heavy: z.literal(true).optional(),
  /** Grips a handle or weight, or leans on the hands: left out while a hand hurts (quick check). */
  uses_hands: z.literal(true).optional(),
  /** Loads the spine standing, unsupported or overhead: left out while the back hurts (quick check). */
  loads_back: z.literal(true).optional(),
  cues: z.array(text).min(1),
  /** Starting load per tier, calibrated like any new exercise (RULES.md). */
  start_load: z.record(z.string().regex(/^tier_\d+$/), z.union([z.number().nonnegative(), z.literal("bodyweight")])),
  /** Its own reps or seconds. Without one it takes the target of the program exercise it replaces. */
  target: TargetSchema.optional(),
}).refine((r) => r.back_friendly || r.loads_back === true, {
  message: "a lift that isn't back-friendly must also be left out on a sore back day (loads_back)",
  path: ["loads_back"],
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
export type ProgramItem = z.infer<typeof ProgramItemSchema>;
export type StartLoad = z.infer<typeof StartLoadSchema>;
export type Target = z.infer<typeof TargetSchema>;
export type SessionOrder = z.infer<typeof SessionOrderSchema>;
export type Machine = z.infer<typeof MachineSchema>;
export type Replacement = z.infer<typeof ReplacementSchema>;
export type Food = z.infer<typeof FoodSchema>;
