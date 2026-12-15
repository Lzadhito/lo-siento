export type PlateItem = { kcal: number; protein_g: number; price_idr: number | null };
export type PlateTotal = { kcal: number; protein_g: number; price_idr: number | null };

/** Sums a plate. The price is null when any part has no price, so a partial sum is never shown as the total. */
export function plateTotal(items: PlateItem[]): PlateTotal {
  const kcal = Math.round(items.reduce((a, i) => a + i.kcal, 0));
  const protein_g = Math.round(items.reduce((a, i) => a + i.protein_g, 0) * 10) / 10;
  const price_idr = items.some((i) => i.price_idr === null) ? null : items.reduce((a, i) => a + (i.price_idr ?? 0), 0);
  return { kcal, protein_g, price_idr };
}
