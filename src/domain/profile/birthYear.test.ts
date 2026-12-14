import { describe, expect, test } from "vitest";
import { MAX_AGE, MIN_AGE, validateBirthYear } from "./birthYear";

const NOW = 2026;

describe("validateBirthYear", () => {
  test("accepts a plausible adult birth year and returns the age", () => {
    expect(validateBirthYear(1990, NOW)).toEqual({ ok: true, age: 36 });
  });

  test("empty is rejected, never defaulted", () => {
    expect(validateBirthYear(null, NOW)).toEqual({ ok: false, reason: "required" });
    expect(validateBirthYear(undefined, NOW)).toEqual({ ok: false, reason: "required" });
    expect(validateBirthYear(Number.NaN, NOW)).toEqual({ ok: false, reason: "required" });
  });

  test("not a whole year is rejected", () => {
    expect(validateBirthYear(1990.5, NOW)).toEqual({ ok: false, reason: "not_a_year" });
  });

  test("a year in the future is rejected", () => {
    expect(validateBirthYear(NOW + 1, NOW)).toEqual({ ok: false, reason: "future" });
  });

  test("under the minimum age is rejected", () => {
    expect(validateBirthYear(NOW - (MIN_AGE - 1), NOW)).toEqual({ ok: false, reason: "too_young" });
  });

  test("exactly the minimum and maximum age are accepted", () => {
    expect(validateBirthYear(NOW - MIN_AGE, NOW)).toEqual({ ok: true, age: MIN_AGE });
    expect(validateBirthYear(NOW - MAX_AGE, NOW)).toEqual({ ok: true, age: MAX_AGE });
  });

  test("over the maximum age is rejected", () => {
    expect(validateBirthYear(NOW - MAX_AGE - 1, NOW)).toEqual({ ok: false, reason: "too_old" });
  });

  test("uses the year it is given, not the clock", () => {
    expect(validateBirthYear(1990, 2030)).toEqual({ ok: true, age: 40 });
  });
});
