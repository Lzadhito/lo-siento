import { describe, expect, test } from "vitest";
import { forGrams, parseAmount, scaleAmount } from "./portion";

describe("portion", () => {
  test("the usual portion keeps its numbers", () => {
    expect(forGrams({ kcal: 130, protein_g: 8 }, 40, 40)).toEqual({ kcal: 130, protein_g: 8 });
  });
  test("grams scale kcal and protein", () => {
    expect(forGrams({ kcal: 130, protein_g: 8 }, 40, 100)).toEqual({ kcal: 325, protein_g: 20 });
    expect(forGrams({ kcal: 270, protein_g: 4.5 }, 150, 200)).toEqual({ kcal: 360, protein_g: 6 });
  });
  test("rounds kcal whole and protein to one decimal", () => {
    expect(scaleAmount({ kcal: 135, protein_g: 2.3 }, 1 / 3)).toEqual({ kcal: 45, protein_g: 0.8 });
  });
  test("rejects zero or negative amounts", () => {
    expect(() => scaleAmount({ kcal: 100, protein_g: 1 }, 0)).toThrow();
  });
  test("parses typed amounts", () => {
    expect(parseAmount("120", 2000)).toBe(120);
    expect(parseAmount("1,5", 20)).toBe(1.5);
    expect(parseAmount("", 2000)).toBeNull();
    expect(parseAmount("0", 2000)).toBeNull();
    expect(parseAmount("abc", 2000)).toBeNull();
    expect(parseAmount("5000", 2000)).toBeNull();
  });
});
