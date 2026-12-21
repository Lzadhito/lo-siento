/** Numbers for one logged amount, scaled from a known portion. kcal whole, protein to one decimal. */
export type Amount = { kcal: number; protein_g: number };

/** Scales a portion's numbers by `factor` (eaten amount / usual amount). */
export function scaleAmount(base: Amount, factor: number): Amount {
  if (!Number.isFinite(factor) || factor <= 0) throw new Error("factor must be a positive number");
  return { kcal: Math.round(base.kcal * factor), protein_g: Math.round(base.protein_g * factor * 10) / 10 };
}

/** Catalog food eaten in grams: its numbers are per `portionGrams`. */
export const forGrams = (base: Amount, portionGrams: number, grams: number): Amount => scaleAmount(base, grams / portionGrams);

/** Typed amount: a positive number up to `max`, else null. */
export function parseAmount(s: string, max: number): number | null {
  const n = Number(s.trim().replace(",", "."));
  return s.trim() !== "" && Number.isFinite(n) && n > 0 && n <= max ? n : null;
}
