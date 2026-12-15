import { describe, expect, test } from "vitest";
import { bmr, dailyAllowance, weightInUse } from "./allowance";

const male = { sex: "M" as const, weightKg: 76, heightCm: 167, age: 36, activityFactor: 1.375, pregnantOrBreastfeeding: false };
const female = { sex: "F" as const, weightKg: 65, heightCm: 153, age: 33, activityFactor: 1.375, pregnantOrBreastfeeding: false };

describe("bmr", () => {
  test("male formula", () => expect(bmr("M", 76, 167, 36)).toBeCloseTo(760 + 1043.75 - 180 + 5));
  test("female formula", () => expect(bmr("F", 65, 153, 33)).toBeCloseTo(650 + 956.25 - 165 - 161));
});

describe("dailyAllowance", () => {
  test("TDEE minus 400, protein 1.4 g/kg", () => {
    const a = dailyAllowance(male);
    expect(a.tdee).toBe(Math.round(1628.75 * 1.375));
    expect(a.kcal).toBe(a.tdee - 400);
    expect(a.protein_g).toBe(106);
    expect(a).toMatchObject({ deficit: true, floored: false });
  });

  test("female floor of 1200", () => {
    const a = dailyAllowance(female);
    // 1280.25 * 1.375 = 1760 -> 1360, above the floor
    expect(a.kcal).toBe(a.tdee - 400);
    const small = dailyAllowance({ ...female, weightKg: 42, heightCm: 145, age: 60, activityFactor: 1.2 });
    expect(small).toMatchObject({ kcal: 1200, floored: true });
  });

  test("male floor of 1500", () => {
    const a = dailyAllowance({ ...male, weightKg: 50, heightCm: 150, age: 70, activityFactor: 1.2 });
    expect(a).toMatchObject({ kcal: 1500, floored: true });
  });

  test("pregnant or breastfeeding: no deficit", () => {
    const a = dailyAllowance({ ...female, pregnantOrBreastfeeding: true });
    expect(a.kcal).toBe(a.tdee);
    expect(a.deficit).toBe(false);
  });
});

describe("weightInUse", () => {
  test("no averages: profile weight", () => expect(weightInUse(76, [])).toBe(76));
  test("small changes do not move it", () => expect(weightInUse(76, [75.5, 74.5])).toBe(76));
  test("2 kg or more moves it, then measures from the new weight", () => {
    expect(weightInUse(76, [75, 74])).toBe(74);
    expect(weightInUse(76, [74, 73])).toBe(74);
    expect(weightInUse(76, [74, 72])).toBe(72);
  });
  test("works upward too", () => expect(weightInUse(65, [67.2])).toBe(67.2));
});
