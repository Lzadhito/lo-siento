import { OPTIONS_MAX, OPTIONS_MIN } from "../constants";
import { localDate } from "../week/week";

export type Entry = { eaten_at: string; kcal: number | null; protein_g: number | null };
export type Totals = { kcal: number; protein_g: number; pending: number };
export type Remaining = { kcal: number; protein_g: number; over: boolean };
export type Option = { id: string; name: string; kcal: number; protein_g: number };
export type Ideas = { kind: "fits"; options: Option[] } | { kind: "lightest"; options: Option[] };

/** Entries on the same Jakarta day as `now`. */
export function onDay<T extends Entry>(entries: T[], now: Date | string): T[] {
  const day = localDate(now);
  return entries.filter((e) => localDate(e.eaten_at) === day);
}

/** Adds entries with numbers; entries still waiting for an estimate are counted, not guessed. */
export function totals(entries: Entry[]): Totals {
  let kcal = 0;
  let protein_g = 0;
  let pending = 0;
  for (const e of entries) {
    if (e.kcal === null) pending += 1;
    else {
      kcal += e.kcal;
      protein_g += e.protein_g ?? 0;
    }
  }
  return { kcal: Math.round(kcal), protein_g: Math.round(protein_g), pending };
}

export function remaining(allowance: { kcal: number; protein_g: number }, eaten: Totals): Remaining {
  const kcal = allowance.kcal - eaten.kcal;
  return { kcal: Math.max(0, kcal), protein_g: Math.max(0, allowance.protein_g - eaten.protein_g), over: kcal < 0 };
}

/**
 * PRD F14: options from our own list. Items that fit the remaining kcal, most protein per kcal
 * first, up to OPTIONS_MAX. If nothing fits or the day is over, only the lightest item.
 */
export function ideas(pool: Option[], left: Remaining): Ideas {
  const unique = [...new Map(pool.map((o) => [o.id, o])).values()];
  if (unique.length === 0) return { kind: "fits", options: [] };
  const fits = left.over ? [] : unique.filter((o) => o.kcal > 0 && o.kcal <= left.kcal);
  if (fits.length === 0) {
    const lightest = [...unique].sort((a, b) => a.kcal - b.kcal)[0]!;
    return { kind: "lightest", options: [lightest] };
  }
  const density = (o: Option) => o.protein_g / o.kcal;
  const sorted = fits.sort((a, b) => density(b) - density(a) || a.kcal - b.kcal);
  return { kind: "fits", options: sorted.slice(0, Math.max(OPTIONS_MIN, Math.min(OPTIONS_MAX, sorted.length))) };
}
