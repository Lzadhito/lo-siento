import { describe, expect, test } from "vitest";
import { buildMessages, median, parseEstimate, percentDiff, RequestSchema } from "./estimate";

const good = { items: [{ name: "Nasi uduk", portion: "1 plate", kcal: 400, protein_g: 8 }], kcal_total: 400, kcal_min: 320, kcal_max: 480, protein_g_total: 8 };

describe("parseEstimate", () => {
  test("valid JSON in the schema", () => expect(parseEstimate(JSON.stringify(good))).toEqual(good));
  test("not JSON", () => expect(parseEstimate("about 400 kcal")).toBeNull());
  test("range must hold the total", () => expect(parseEstimate(JSON.stringify({ ...good, kcal_min: 450 }))).toBeNull());
  test("extra fields are refused", () => expect(parseEstimate(JSON.stringify({ ...good, note: "x" }))).toBeNull());
  test("absurd totals are refused", () => expect(parseEstimate(JSON.stringify({ ...good, kcal_total: 90000, kcal_max: 90000 }))).toBeNull());
});

describe("request", () => {
  test("only text and the reference list; nothing else allowed", () => {
    expect(RequestSchema.safeParse({ text: "bakso", references: [] }).success).toBe(true);
    expect(RequestSchema.safeParse({ text: "bakso", references: [], user_id: "x" }).success).toBe(false);
    expect(RequestSchema.safeParse({ text: "", references: [] }).success).toBe(false);
  });
  test("messages carry the text and references only", () => {
    const m = buildMessages({ text: "bakso urat", references: [{ name: "Tahu goreng", portion: "1 piece", kcal: 60, protein_g: 4 }] });
    expect(m[1]!.content).toContain("bakso urat");
    expect(m[1]!.content).toContain("Tahu goreng (1 piece): 60 kcal");
  });
});

describe("20-food test math", () => {
  test("percent difference", () => {
    expect(percentDiff(110, 100)).toBe(10);
    expect(percentDiff(75, 100)).toBe(25);
  });
  test("median", () => {
    expect(median([30, 10, 20])).toBe(20);
    expect(median([10, 20, 30, 40])).toBe(25);
    expect(median([])).toBeNull();
  });
});
