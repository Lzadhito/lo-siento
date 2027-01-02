import { z } from "zod";
import { validateBirthYear, type BirthYearResult } from "../../domain/profile/birthYear";
import { LEVELS } from "../../domain/profile/level";

/** docs/RULES.md: default activity factor. */
export const DEFAULT_ACTIVITY_FACTOR = 1.375;

// Sanity bounds to catch typos (e.g. 1530 cm). Not medical limits.
const HEIGHT_CM = { min: 100, max: 230 };
const WEIGHT_KG = { min: 30, max: 250 };

const birthYearMessages: Record<Extract<BirthYearResult, { ok: false }>["reason"], string> = {
  required: "Add your birth year",
  not_a_year: "Use a whole year, like 1992",
  future: "That year hasn't happened yet",
  too_young: "This app is for adults, so check the year",
  too_old: "That looks too old, check the year",
};

const required = (message: string) => ({ error: message });

/** Built with the current year so validation has no hidden clock. */
export function makeProfileSchema(currentYear: number) {
  return z
    .object({
      // Legacy CP01 label: kept on old profiles, never asked for (see types.ts).
      who: z.enum(["dito", "partner"]).optional(),
      display_name: z.string(required("Add a nickname")).trim().min(1, "Add a nickname"),
      sex: z.enum(["M", "F"], required("Pick one")),
      birth_year: z.number(required("Add your birth year")).superRefine((value, ctx) => {
        const result = validateBirthYear(value, currentYear);
        if (!result.ok) ctx.addIssue({ code: "custom", message: birthYearMessages[result.reason] });
      }),
      height_cm: z
        .number(required("Add your height"))
        .min(HEIGHT_CM.min, "Check your height")
        .max(HEIGHT_CM.max, "Check your height"),
      weight_kg: z
        .number(required("Add your weight"))
        .min(WEIGHT_KG.min, "Check your weight")
        .max(WEIGHT_KG.max, "Check your weight"),
      sessions_per_week: z
        .number(required("How many sessions a week?"))
        .int("Use a whole number")
        .min(1, "At least 1 a week")
        .max(7, "Max 7 a week"),
      level: z.enum(LEVELS.map((l) => l.id) as ["starting", "steady", "strong"], required("Pick your experience")),
      // FB-077: asked in onboarding. Left out by the profile form, where the picks save on tap.
      side_quests: z.array(z.string()).min(1, "Pick at least one").optional(),
      activity_factor: z.number().positive().default(DEFAULT_ACTIVITY_FACTOR),
      is_pregnant_or_breastfeeding: z.boolean().default(false),
      // Hidden from the partner until the owner turns it on (CLAUDE.md rule 1).
      share_with_partner: z.boolean().default(false),
    })
    .transform((p) => ({
      ...p,
      // FB-003: the level picks the starting-load column.
      tier: LEVELS.find((l) => l.id === p.level)!.tier as string,
      // The flag only applies to female profiles.
      is_pregnant_or_breastfeeding: p.sex === "F" ? p.is_pregnant_or_breastfeeding : false,
    }));
}

export type ProfileInput = z.input<ReturnType<typeof makeProfileSchema>>;
export type ProfileValues = z.output<ReturnType<typeof makeProfileSchema>>;
