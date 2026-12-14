import { describe, expect, test } from "vitest";
import { ideas, onDay, remaining, totals } from "./today";

const e = (eaten_at: string, kcal: number | null, protein_g: number | null = null) => ({ eaten_at, kcal, protein_g });

describe("onDay", () => {
  test("uses the Jakarta day", () => {
    // 23:30 UTC on the 14th is 06:30 on the 15th in Jakarta
    const now = "2026-12-15T02:00:00Z";
    const rows = [e("2026-12-14T23:30:00Z", 100), e("2026-12-14T16:59:00Z", 200), e("2026-12-14T17:00:00Z", 300)];
    expect(onDay(rows, now).map((r) => r.kcal)).toEqual([100, 300]);
  });
});

describe("totals", () => {
  test("adds numbers and counts pending", () => {
    expect(totals([e("x", 300, 10), e("x", null), e("x", 150.4, 5.4)])).toEqual({ kcal: 450, protein_g: 15, pending: 1 });
  });
});

describe("remaining", () => {
  test("left today", () => expect(remaining({ kcal: 1800, protein_g: 100 }, { kcal: 600, protein_g: 30, pending: 0 })).toEqual({ kcal: 1200, protein_g: 70, over: false }));
  test("over", () => expect(remaining({ kcal: 1800, protein_g: 100 }, { kcal: 1900, protein_g: 120, pending: 0 })).toEqual({ kcal: 0, protein_g: 0, over: true }));
});

const o = (id: string, kcal: number, protein_g: number) => ({ id, name: id, kcal, protein_g });
const pool = [o("rice", 260, 5), o("tempe", 120, 9), o("egg", 90, 7), o("chicken", 250, 25), o("tea", 100, 0), o("tofu", 80, 8), o("soup", 40, 2)];

describe("ideas", () => {
  test("fits: most protein per kcal first, at most 5", () => {
    const r = ideas(pool, { kcal: 700, protein_g: 50, over: false });
    expect(r.kind).toBe("fits");
    expect(r.options.map((x) => x.id)).toEqual(["tofu", "chicken", "egg", "tempe", "soup"]);
  });
  test("only what fits", () => {
    const r = ideas(pool, { kcal: 95, protein_g: 10, over: false });
    expect(r.options.map((x) => x.id)).toEqual(["tofu", "egg", "soup"]);
  });
  test("nothing fits: lightest only", () => {
    expect(ideas(pool, { kcal: 20, protein_g: 0, over: false })).toEqual({ kind: "lightest", options: [o("soup", 40, 2)] });
  });
  test("over: lightest only", () => {
    expect(ideas(pool, { kcal: 0, protein_g: 0, over: true }).kind).toBe("lightest");
  });
  test("empty pool", () => expect(ideas([], { kcal: 500, protein_g: 0, over: false }).options).toEqual([]));
});
