import { beforeEach, expect, test } from "vitest";
import { db } from "../../data/db";
import { create, list } from "../../data/repo";
import { finishSession, logSet, startSession } from "./actions";

const base = {
  user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 167, weight_kg: 76,
  activity_factor: 1.375, sessions_per_week: 3, tier: "tier_2", is_pregnant_or_breastfeeding: false, share_with_partner: false,
};
beforeEach(async () => void (await Promise.all([...db.tables].map((t) => t.clear()))));

test("a workout that raised a level keeps it for friends; the first one doesn't (FB-083)", async () => {
  const profile = await create("profiles", base);
  const workout = async (kg: number) => {
    const s = await startSession(profile, "A", false);
    for (const set of [1, 2]) await logSet(profile, s.id, "chest_press", "horizontal_push", set, kg, 10, 2);
    await finishSession(profile, s.id, null);
    return (await list("workout_sessions")).find((x) => x.id === s.id)!;
  };
  expect((await workout(20)).level_ups).toBeUndefined();
  expect((await workout(22.5)).level_ups).toEqual([{ group: "chest", level: 9, kg: 22.5, reps: 10 }]);
});
