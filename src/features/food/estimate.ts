import { foods } from "../../content";
import { list, update } from "../../data/repo";
import type { FoodLog, MyFood } from "../../data/types";
import { EstimateSchema, type Estimate, type EstimateRequest, type Reference } from "../../../supabase/functions/_shared/estimate";

/** The local reference list sent with the text (ARCHITECTURE.md). Names and numbers only. */
export function references(myFoods: MyFood[]): Reference[] {
  return [
    ...foods.map((f) => ({ name: f.name, portion: f.portion, kcal: f.kcal, protein_g: f.protein_g })),
    ...myFoods.map((m) => ({ name: m.name.slice(0, 80), portion: "my portion", kcal: m.kcal, protein_g: m.protein_g })),
  ].slice(0, 80);
}

export type Estimator = (req: EstimateRequest) => Promise<Estimate | null>;

/** A pending entry becomes an AI entry: components, total and range. */
export function applyEstimate(log: FoodLog, e: Estimate) {
  return update("food_logs", log.id, {
    items: e.items.map((i) => ({ ref: null, name: i.name, portion: i.portion, kcal: i.kcal, protein_g: i.protein_g })),
    kcal: Math.round(e.kcal_total),
    protein_g: Math.round(e.protein_g_total * 10) / 10,
    kcal_min: Math.round(e.kcal_min),
    kcal_max: Math.round(e.kcal_max),
    source: "ai",
    status: "ok",
  });
}

/**
 * Estimates every pending entry of this profile, one by one. A failure (offline, limit, bad answer)
 * leaves that entry pending for next time (ARCHITECTURE.md "On failure or offline").
 */
export async function estimatePending(profileId: string, estimator: Estimator): Promise<number> {
  const pending = await list("food_logs", (l) => l.profile_id === profileId && l.status === "pending");
  const mine = await list("my_foods", (m) => m.profile_id === profileId);
  const refs = references(mine);
  let done = 0;
  for (const log of pending) {
    const e = await estimator({ text: log.text, references: refs }).catch(() => null);
    const valid = e ? EstimateSchema.safeParse(e) : null;
    if (!valid?.success) continue;
    await applyEstimate(log, valid.data);
    done++;
  }
  return done;
}

/** F13: an AI result can be corrected. Marks it corrected so the summary can count it. */
export function correctLog(log: FoodLog, kcal: number, proteinG: number) {
  return update("food_logs", log.id, { kcal, protein_g: proteinG, corrected: log.source === "ai" ? true : log.corrected });
}
