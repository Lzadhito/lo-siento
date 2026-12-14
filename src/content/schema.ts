import { z } from 'zod';
import { ALLOWED_EXERCISE_IDS } from './allowed';

export const TIERS = ['tier_1', 'tier_2'] as const;
export type Tier = (typeof TIERS)[number];

/**
 * "Recommend, don't restrict": one recommended value, the other valid options, and a short reason.
 * Options come only from docs/CONTENT.md, never free-form. `assumption` marks values the owner has not decided yet.
 */
export type Choice<V> = { recommended: V; options: V[]; why: string; assumption?: boolean };

export function choice<T extends z.ZodType>(item: T): z.ZodType<Choice<z.output<T>>> {
  const value = item as z.ZodType<unknown>;
  return z
    .object({
      recommended: value,
      options: z.array(value).min(1),
      why: z.string().min(1),
      assumption: z.boolean().optional(),
    })
    .refine((c) => c.options.includes(c.recommended), { message: 'recommended must be one of options' })
    .refine((c) => new Set(c.options).size === c.options.length, { message: 'options must not repeat' }) as z.ZodType<
    Choice<z.output<T>>
  >;
}

export const exerciseIdSchema = z.enum(ALLOWED_EXERCISE_IDS);

/** A starting load: kilograms, or no added load. */
export const loadSchema = z.union([z.number().positive(), z.literal('bodyweight')]);
export type Load = z.infer<typeof loadSchema>;

export const startLoadsSchema = z.object({
  tier_1: choice(loadSchema),
  tier_2: choice(loadSchema),
});

const per = z.enum(['side', 'hand']).optional();

/** Either a rep range or a duration. `sets` is optional: weighted lifts follow the sets-per-week rule in docs/RULES.md. */
export const targetSchema = z.discriminatedUnion('kind', [
  z.object({
    kind: z.literal('reps'),
    min: z.number().int().positive(),
    max: z.number().int().positive(),
    sets: z.number().int().positive().optional(),
    per,
  }),
  z.object({
    kind: z.literal('seconds'),
    seconds: z.number().int().positive(),
    max_seconds: z.number().int().positive().optional(),
    sets: z.number().int().positive().optional(),
    per,
  }),
]);

export const patternSchema = z.enum([
  'squat',
  'hinge',
  'horizontal_push',
  'vertical_push',
  'horizontal_pull',
  'vertical_pull',
  'knee_flexion',
  'carry',
  'core',
  'cardio',
]);

export const exerciseSchema = z
  .object({
    id: exerciseIdSchema,
    name: z.string().min(1),
    kind: z.enum(['load', 'core', 'warmup', 'cardio']),
    pattern: patternSchema,
    target: targetSchema,
    cues: z.array(z.string().min(1)),
    why: z.string().min(1).optional(),
    start_load: startLoadsSchema.optional(),
    /** Set when the entry goes beyond what docs/CONTENT.md says. */
    assumption: z.string().min(1).optional(),
  })
  .superRefine((e, ctx) => {
    if (e.kind === 'load') {
      if (!e.why) ctx.addIssue({ code: 'custom', message: 'load exercises need a "why" line', path: ['why'] });
      if (!e.start_load) ctx.addIssue({ code: 'custom', message: 'load exercises need start_load', path: ['start_load'] });
    }
    if ((e.kind === 'load' || e.kind === 'core') && e.cues.length === 0) {
      ctx.addIssue({ code: 'custom', message: 'needs technique cues', path: ['cues'] });
    }
    if (e.target.kind === 'reps' && e.target.min > e.target.max) {
      ctx.addIssue({ code: 'custom', message: 'min reps above max', path: ['target'] });
    }
  });

export const sessionSchema = z.object({
  id: z.enum(['A', 'B']),
  warmup: exerciseIdSchema,
  core: z.array(exerciseIdSchema).length(3),
  /** Five load slots, in order. Each is a choice so a slot can offer an alternative. */
  slots: z.array(choice(exerciseIdSchema)).length(5),
  cardio: choice(exerciseIdSchema),
});

export type Exercise = z.infer<typeof exerciseSchema>;
export type Session = z.infer<typeof sessionSchema>;
export type StartLoads = z.infer<typeof startLoadsSchema>;
