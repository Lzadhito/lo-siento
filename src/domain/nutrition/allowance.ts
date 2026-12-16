import { DEFICIT_KCAL, KCAL_FLOOR, PROTEIN_G_PER_KG, RECALC_WEIGHT_CHANGE_KG } from "../constants";

export type Sex = "M" | "F";

export type AllowanceInput = {
  sex: Sex;
  weightKg: number;
  heightCm: number;
  age: number;
  activityFactor: number;
  pregnantOrBreastfeeding: boolean;
  /** FB-009 fuel check: pause the deficit today (low weight or a fast drop). */
  pauseDeficit?: boolean;
};

export type Allowance = {
  kcal: number;
  protein_g: number;
  tdee: number;
  /** False when pregnant or breastfeeding: no deficit (RULES.md). */
  deficit: boolean;
  /** True when the floor was used instead of TDEE minus the deficit. */
  floored: boolean;
};

/** Mifflin-St Jeor (RULES.md). */
export function bmr(sex: Sex, weightKg: number, heightCm: number, age: number): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === "M" ? base + 5 : base - 161;
}

export function dailyAllowance(p: AllowanceInput): Allowance {
  const tdee = Math.round(bmr(p.sex, p.weightKg, p.heightCm, p.age) * p.activityFactor);
  const protein_g = Math.round(p.weightKg * PROTEIN_G_PER_KG);
  if (p.pregnantOrBreastfeeding || p.pauseDeficit) return { kcal: tdee, protein_g, tdee, deficit: false, floored: false };
  const target = tdee - DEFICIT_KCAL;
  const floor = KCAL_FLOOR[p.sex];
  return target < floor
    ? { kcal: floor, protein_g, tdee, deficit: true, floored: true }
    : { kcal: target, protein_g, tdee, deficit: true, floored: false };
}

/**
 * The weight the allowance uses. Starts at the profile weight and moves only when a weekly
 * average (oldest first) differs from it by RECALC_WEIGHT_CHANGE_KG or more (RULES.md).
 */
export function weightInUse(profileWeightKg: number, weeklyAveragesOldestFirst: number[]): number {
  let current = profileWeightKg;
  for (const avg of weeklyAveragesOldestFirst) {
    if (Math.abs(avg - current) >= RECALC_WEIGHT_CHANGE_KG - 1e-9) current = avg;
  }
  return current;
}
