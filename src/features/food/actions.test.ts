import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { foods } from "../../content";
import { logCatalogFood, logMyFood, logText, removeLog, saveAsMyFood, saveBodyMetric } from "./actions";
import { allowanceFor, readFood } from "./data";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};

beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
});

describe("food actions", () => {
  test("catalog, my food, manual and pending entries, each with an outbox entry", async () => {
    const p = await create("profiles", base);
    const tempe = foods.find((f) => f.id === "tempe_goreng")!;
    await logCatalogFood(p, tempe);
    const manual = await logText(p, "Nasi uduk", 400, 9);
    await logText(p, "Bakso", null, null);
    const mine = await saveAsMyFood(p, manual, []);
    await logMyFood(p, mine);

    const data = await readFood(p.id);
    // Same-millisecond entries can come back in any order.
    expect(data.logs.map((l) => [l.source, l.status, l.kcal]).sort()).toEqual([
      ["catalog", "ok", tempe.kcal],
      ["manual", "ok", 400],
      ["manual", "pending", null],
      ["saved", "ok", 400],
    ].sort());
    expect(data.myFoods[0]).toMatchObject({ name: "Nasi uduk", use_count: 2 });
    expect((await db.outbox.toArray()).filter((o) => o.table === "food_logs")).toHaveLength(4);
  });

  test("FB-028: other grams or servings scale the numbers and show in the name", async () => {
    const p = await create("profiles", base);
    const tempe = foods.find((f) => f.id === "tempe_goreng")!;
    const byGrams = await logCatalogFood(p, tempe, undefined, tempe.grams * 2);
    expect(byGrams).toMatchObject({ text: `Tempe goreng, ${tempe.grams * 2} g`, kcal: tempe.kcal * 2, protein_g: tempe.protein_g * 2 });
    expect(byGrams.items).toEqual([{ ref: tempe.id, name: "Tempe goreng", portion: `${tempe.grams * 2} g`, kcal: tempe.kcal * 2, protein_g: tempe.protein_g * 2 }]);
    const mine = await create("my_foods", { profile_id: p.id, name: "Oatmeal", kcal: 150, protein_g: 5, use_count: 1 });
    expect(await logMyFood(p, mine, undefined, 1.5)).toMatchObject({ text: "Oatmeal, 1.5 servings", kcal: 225, protein_g: 7.5 });
  });

  test("saving the same name twice keeps one my-food item", async () => {
    const p = await create("profiles", base);
    const log = await logText(p, "Oatmeal", 150, 5);
    const first = await saveAsMyFood(p, log, []);
    const again = await saveAsMyFood(p, log, [first]);
    expect(again.id).toBe(first.id);
    expect(await list("my_foods")).toHaveLength(1);
  });

  test("pending entries cannot be saved as my food", async () => {
    const p = await create("profiles", base);
    const log = await logText(p, "Bakso", null, null);
    await expect(saveAsMyFood(p, log, [])).rejects.toThrow();
  });

  test("remove is a soft delete", async () => {
    const p = await create("profiles", base);
    const log = await logText(p, "Bakso", 300, 12);
    await removeLog(log);
    expect((await readFood(p.id)).logs).toHaveLength(0);
    expect(await db.food_logs.count()).toBe(1);
  });

  test("other profiles' food is not read", async () => {
    const a = await create("profiles", base);
    const b = await create("profiles", { ...base, display_name: "Alex" });
    await logText(a, "Bakso", 300, 12);
    expect((await readFood(b.id)).logs).toHaveLength(0);
  });
});

describe("body metrics and allowance", () => {
  test("one row per day, later values merge", async () => {
    const p = await create("profiles", base);
    const m = await saveBodyMetric(p, "2026-12-14", { weight_kg: 76, waist_cm: null }, []);
    await saveBodyMetric(p, "2026-12-14", { weight_kg: null, waist_cm: 90 }, [m]);
    const rows = await list("body_metrics");
    expect(rows).toHaveLength(1);
    expect(rows[0]).toMatchObject({ weight_kg: 76, waist_cm: 90 });
  });

  test("allowance follows the weekly trend only after 2 kg", async () => {
    const p = await create("profiles", base);
    const plain = allowanceFor(p, [], 2026);
    expect(plain.weightKg).toBe(76);
    const m1 = await saveBodyMetric(p, "2026-12-14", { weight_kg: 75, waist_cm: null }, []);
    expect(allowanceFor(p, [m1], 2026).kcal).toBe(plain.kcal);
    const m2 = await saveBodyMetric(p, "2026-12-21", { weight_kg: 73.5, waist_cm: null }, [m1]);
    const moved = allowanceFor(p, [m1, m2], 2026);
    expect(moved.weightKg).toBe(73.5);
    expect(moved.kcal).toBeLessThan(plain.kcal);
  });
});
