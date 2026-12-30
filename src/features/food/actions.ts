import { create, softDelete, update } from "../../data/repo";
import { trackEvent } from "../../app/analytics";
import type { BodyMetric, FoodLog, MyFood, Profile } from "../../data/types";
import type { Food } from "../../content/schemas";
import { forGrams, scaleAmount } from "../../domain/nutrition/portion";

/** One logged thing. `ref` is a catalog id or a my-food row id; null for typed entries. */
export type LoggedItem = { ref: string | null; name: string; portion: string | null; kcal: number | null; protein_g: number | null };

const now = () => new Date().toISOString();

export const itemsOf = (log: FoodLog): LoggedItem[] => (Array.isArray(log.items) ? (log.items as LoggedItem[]) : []);

/** A catalog food, by default its usual portion. Other grams scale kcal and protein and show in the name. */
export function logCatalogFood(profile: Profile, food: Food, eatenAt = now(), grams = food.grams): Promise<FoodLog> {
  const usual = grams === food.grams;
  const { kcal, protein_g } = usual ? food : forGrams(food, food.grams, grams);
  const name = usual ? food.name : `${food.name}, ${grams} g`;
  return create("food_logs", {
    profile_id: profile.id,
    eaten_at: eatenAt,
    text: name,
    items: [{ ref: food.id, name: food.name, portion: usual ? food.portion : `${grams} g`, kcal, protein_g }],
    kcal,
    protein_g,
    source: "catalog",
    status: "ok",
    corrected: false,
  });
}

/** A saved food, by default one serving. Other servings scale kcal and protein and show in the name. */
export async function logMyFood(profile: Profile, mine: MyFood, eatenAt = now(), servings = 1): Promise<FoodLog> {
  trackEvent("food_logged");
  const one = servings === 1;
  const { kcal, protein_g } = one ? mine : scaleAmount(mine, servings);
  const name = one ? mine.name : `${mine.name}, ${servings} servings`;
  const log = await create("food_logs", {
    profile_id: profile.id,
    eaten_at: eatenAt,
    text: name,
    items: [{ ref: mine.id, name: mine.name, portion: one ? null : `${servings} servings`, kcal, protein_g }],
    kcal,
    protein_g,
    source: "saved",
    status: "ok",
    corrected: false,
  });
  await update("my_foods", mine.id, { use_count: mine.use_count + 1 });
  return log;
}

/**
 * Free text. With kcal typed in it is a manual entry; without, it waits as `pending` for the
 * AI estimate (CP08). Nothing is guessed on the phone.
 */
export function logText(profile: Profile, text: string, kcal: number | null, proteinG: number | null, eatenAt = now()): Promise<FoodLog> {
  const name = text.trim();
  const known = kcal !== null;
  return create("food_logs", {
    profile_id: profile.id,
    eaten_at: eatenAt,
    text: name,
    items: [{ ref: null, name, portion: null, kcal: known ? kcal : null, protein_g: known ? (proteinG ?? 0) : null }],
    kcal: known ? kcal : null,
    protein_g: known ? (proteinG ?? 0) : null,
    source: "manual",
    status: known ? "ok" : "pending",
    corrected: false,
  });
}

/** Saves an entry with numbers as a one-tap my-food item. Returns the existing one if the name is already saved. */
export async function saveAsMyFood(profile: Profile, log: FoodLog, existing: MyFood[]): Promise<MyFood> {
  if (log.kcal === null) throw new Error("only entries with numbers can be saved");
  const same = existing.find((m) => m.name.toLowerCase() === log.text.toLowerCase());
  if (same) return same;
  return create("my_foods", { profile_id: profile.id, name: log.text, kcal: log.kcal, protein_g: log.protein_g ?? 0, use_count: 1 });
}

export const removeLog = (log: FoodLog) => softDelete("food_logs", log.id);
export const removeMyFood = (mine: MyFood) => softDelete("my_foods", mine.id);

/** One row per day: a second save on the same day updates it, keeping values not given. */
export async function saveBodyMetric(
  profile: Profile,
  date: string,
  values: { weight_kg: number | null; waist_cm: number | null },
  existing: BodyMetric[],
): Promise<BodyMetric> {
  const same = existing.find((m) => m.date === date);
  if (same) {
    return update("body_metrics", same.id, {
      weight_kg: values.weight_kg ?? same.weight_kg,
      waist_cm: values.waist_cm ?? same.waist_cm,
    });
  }
  return create("body_metrics", { profile_id: profile.id, date, ...values });
}

/** A warteg plate or pack: one entry, each component in `items` (cp05). */
export function logPlate(profile: Profile, name: string, parts: Food[], eatenAt = now()): Promise<FoodLog> {
  const kcal = Math.round(parts.reduce((a, f) => a + f.kcal, 0));
  const protein_g = Math.round(parts.reduce((a, f) => a + f.protein_g, 0) * 10) / 10;
  return create("food_logs", {
    profile_id: profile.id,
    eaten_at: eatenAt,
    text: name,
    items: parts.map((f) => ({ ref: f.id, name: f.name, portion: f.portion, kcal: f.kcal, protein_g: f.protein_g })),
    kcal,
    protein_g,
    source: "catalog",
    status: "ok",
    corrected: false,
  });
}
