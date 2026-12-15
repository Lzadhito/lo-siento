import { expect, test } from "vitest";
import { plateTotal } from "./plate";

test("sums kcal, protein and price", () => {
  expect(plateTotal([{ kcal: 135, protein_g: 2.3, price_idr: 3000 }, { kcal: 130, protein_g: 8, price_idr: 2000 }])).toEqual({ kcal: 265, protein_g: 10.3, price_idr: 5000 });
});
test("unknown price makes the total price unknown", () => {
  expect(plateTotal([{ kcal: 100, protein_g: 1, price_idr: null }, { kcal: 100, protein_g: 1, price_idr: 1000 }]).price_idr).toBeNull();
});
test("empty plate", () => expect(plateTotal([])).toEqual({ kcal: 0, protein_g: 0, price_idr: 0 }));
