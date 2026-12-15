// Shared by the Edge Function (Deno) and the app (Vite). Only depends on zod.
// CLAUDE.md rule 4: AI only estimates calories/protein from free text. Send only the food text and the reference list.
import { z } from "zod";

/** ARCHITECTURE.md "AI calorie estimate": the shape asked of the model, re-validated here. */
export const EstimateSchema = z
  .strictObject({
    items: z
      .array(z.strictObject({ name: z.string().min(1), portion: z.string().min(1), kcal: z.number().nonnegative(), protein_g: z.number().nonnegative() }))
      .min(1)
      .max(20),
    kcal_total: z.number().nonnegative().max(5000),
    kcal_min: z.number().nonnegative(),
    kcal_max: z.number().nonnegative().max(8000),
    protein_g_total: z.number().nonnegative().max(400),
  })
  .refine((e) => e.kcal_min <= e.kcal_total && e.kcal_total <= e.kcal_max, { message: "range must contain the total" });

export type Estimate = z.infer<typeof EstimateSchema>;

export const ReferenceSchema = z.strictObject({ name: z.string().min(1).max(80), portion: z.string().max(60), kcal: z.number().nonnegative(), protein_g: z.number().nonnegative() });
export type Reference = z.infer<typeof ReferenceSchema>;

/** What the app sends. Nothing about the person: no name, weight or id. */
export const RequestSchema = z.strictObject({
  text: z.string().trim().min(1).max(300),
  references: z.array(ReferenceSchema).max(80),
});
export type EstimateRequest = z.infer<typeof RequestSchema>;

/** JSON schema for the model's structured output (same shape as EstimateSchema). */
export const estimateJsonSchema = {
  type: "object",
  additionalProperties: false,
  required: ["items", "kcal_total", "kcal_min", "kcal_max", "protein_g_total"],
  properties: {
    items: {
      type: "array",
      items: {
        type: "object",
        additionalProperties: false,
        required: ["name", "portion", "kcal", "protein_g"],
        properties: { name: { type: "string" }, portion: { type: "string" }, kcal: { type: "number" }, protein_g: { type: "number" } },
      },
    },
    kcal_total: { type: "number" },
    kcal_min: { type: "number" },
    kcal_max: { type: "number" },
    protein_g_total: { type: "number" },
  },
} as const;

export function buildMessages(req: EstimateRequest) {
  const refs = req.references.map((r) => `- ${r.name} (${r.portion}): ${r.kcal} kcal, ${r.protein_g} g protein`).join("\n");
  return [
    {
      role: "system",
      content:
        "You estimate calories and protein for food eaten in Indonesia. Split the description into components with a typical portion each. " +
        "Prefer the reference list when a component matches it. Give a realistic total and a range (min to max). Answer only with JSON matching the schema.",
    },
    { role: "user", content: `Reference list:\n${refs || "(empty)"}\n\nFood eaten: ${req.text}` },
  ];
}

/** Model reply text → validated estimate, or null when it doesn't fit the schema (the entry then stays pending). */
export function parseEstimate(raw: string): Estimate | null {
  try {
    const parsed = EstimateSchema.safeParse(JSON.parse(raw));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** For the 20-food test (CONTENT.md "AI test"): % difference per item and the median. */
export function percentDiff(estimate: number, known: number): number {
  return known === 0 ? (estimate === 0 ? 0 : 100) : Math.round((Math.abs(estimate - known) / known) * 1000) / 10;
}
export function median(xs: number[]): number | null {
  if (xs.length === 0) return null;
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid]! : (s[mid - 1]! + s[mid]!) / 2;
}
