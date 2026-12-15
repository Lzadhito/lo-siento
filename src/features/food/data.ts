import { list } from "../../data/repo";
import type { BodyMetric, FoodLog, MyFood, Profile } from "../../data/types";
import { weeklyAverages } from "../../domain/body/trend";
import { fuelCheck, type FuelReason } from "../../domain/body/fuel";
import { dailyAllowance, weightInUse, type Allowance } from "../../domain/nutrition/allowance";

export type FoodData = { logs: FoodLog[]; myFoods: MyFood[]; metrics: BodyMetric[] };

export async function readFood(profileId: string): Promise<FoodData> {
  const mine = <T extends { profile_id: string }>(r: T) => r.profile_id === profileId;
  const [logs, myFoods, metrics] = await Promise.all([list("food_logs", mine), list("my_foods", mine), list("body_metrics", mine)]);
  return {
    logs: logs.sort((a, b) => a.eaten_at.localeCompare(b.eaten_at)),
    myFoods: myFoods.sort((a, b) => b.use_count - a.use_count || a.name.localeCompare(b.name)),
    metrics,
  };
}

/** The allowance for this profile, using the weight that follows the weekly trend. */
export function allowanceFor(profile: Profile, metrics: BodyMetric[], currentYear: number): Allowance & { weightKg: number; fuel: FuelReason | null } {
  const weights = weeklyAverages(metrics).flatMap((w) => (w.weight_kg === null ? [] : [w.weight_kg]));
  const weightKg = weightInUse(profile.weight_kg, weights);
  // FB-009: checked again every time the screen reads, so a new weigh-in changes today's number.
  const fuel = fuelCheck({ heightCm: profile.height_cm, profileWeightKg: profile.weight_kg, metrics });
  return {
    ...dailyAllowance({
      sex: profile.sex,
      weightKg,
      heightCm: profile.height_cm,
      age: currentYear - profile.birth_year,
      activityFactor: profile.activity_factor,
      pregnantOrBreastfeeding: profile.is_pregnant_or_breastfeeding,
      pauseDeficit: fuel !== null,
    }),
    weightKg,
    fuel,
  };
}
