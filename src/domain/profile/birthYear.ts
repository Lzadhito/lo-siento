import { MAX_AGE, MIN_AGE } from "./constants";

export { MAX_AGE, MIN_AGE };

export type BirthYearResult =
  | { ok: true; age: number }
  | { ok: false; reason: "required" | "not_a_year" | "future" | "too_young" | "too_old" };

/**
 * Checks a birth year typed by the user. docs/RULES.md: birth year is required and an age is never guessed.
 * The current year is passed in so the function has no hidden clock.
 */
export function validateBirthYear(value: number | null | undefined, currentYear: number): BirthYearResult {
  if (value === null || value === undefined || Number.isNaN(value)) return { ok: false, reason: "required" };
  if (!Number.isInteger(value)) return { ok: false, reason: "not_a_year" };
  if (value > currentYear) return { ok: false, reason: "future" };
  const age = currentYear - value;
  if (age < MIN_AGE) return { ok: false, reason: "too_young" };
  if (age > MAX_AGE) return { ok: false, reason: "too_old" };
  return { ok: true, age };
}
