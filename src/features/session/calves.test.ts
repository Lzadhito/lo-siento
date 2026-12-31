import { beforeEach, describe, expect, test } from "vitest";
import { findExercise } from "../../content";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, startSession } from "./actions";
import { readTraining } from "./history";
import { buildToday, type TodayInput } from "./plan";
import { offersFor, swapGroups, swapToday } from "./swap";

let profile: Profile;
beforeEach(async () => {
  await Promise.all([...db.tables].map((t) => t.clear()));
  profile = await create("profiles", {
    user_id: null, household_id: null, display_name: "Sam", sex: "M" as const, birth_year: 1990, height_cm: 170, weight_kg: 70,
    activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", is_pregnant_or_breastfeeding: false, share_with_partner: false,
  });
});
const today = async (o: Partial<TodayInput> = {}) =>
  buildToday({ profile, training: await readTraining(profile.id), now: new Date().toISOString(), lowEnergy: false, knee: "none", ...o });
const calf = findExercise("standing_calf_raise")!;
const free = { kneeMode: false };
const ids = (l: { id: string }[]) => l.map((e) => e.id);

describe("calves (FB-062)", () => {
  test("Legs & glutes has the standing calf raise, with no weight and no push to add one", async () => {
    const item = (await today({ focus: "legs" })).items.find((i) => i.exercise.id === calf.id)!;
    expect(item).toMatchObject({ load: "bodyweight", automatic: false, skipped: false, target: { reps: { min: 10, max: 12 } } });
  });

  test("Swap has a Calves group with the other four; a sore back or hand drops the dumbbell one", async () => {
    const t = await readTraining(profile.id);
    expect(swapGroups(t, findExercise("leg_curl")!, free).map((g) => g.name)).toContain("Calves");
    expect(ids(offersFor(t, "calf_raise", calf, free)).sort()).toEqual(["db_calf_raise", "leg_press_calf_raise", "seated_calf_raise", "single_leg_calf_raise"]);
    for (const avoid of [{ hand: "none" as const, back: true }, { hand: "both" as const, back: false }]) {
      expect(ids(offersFor(t, "calf_raise", calf, { ...free, avoid }))).not.toContain("db_calf_raise");
    }
  });

  test("a swap uses the move's own start weight", async () => {
    const s = await startSession(profile, "A", false, "full", "legs");
    await swapToday(profile, s.id, calf.id, "seated_calf_raise", "bored");
    expect((await today({ focus: "legs", sessionId: s.id })).items.find((i) => i.slot === calf.id)).toMatchObject({ kind: "machine", load: 20, target: { reps: { min: 10, max: 12 } } });
  });

  test("a hurting knee rests the calves", async () => {
    expect((await today({ focus: "legs", knee: "stop_legs" })).items.find((i) => i.exercise.id === calf.id)!.skipped).toBe(true);
    expect(offersFor(await readTraining(profile.id), "calf_raise", findExercise("chest_press")!, { kneeMode: true, restLegs: true })).toEqual([]);
  });

  test("weak calves get an extra set in the next recommended session", async () => {
    const s = await startSession(profile, "A", false, "full", "legs");
    await logSet(profile, s.id, calf.id, "calf_raise", 1, "bodyweight", 12, null);
    await finishSession(profile, s.id, 1, ["calf_raise"]);
    const next = await today();
    expect(next.focus).toBeNull();
    // The calf slot takes turns (FB-073), so it is the other calf raise this time.
    expect(next.items.find((i) => i.exercise.pattern === "calf_raise")).toMatchObject({ pushed: true, sets: next.sets + 1 });
    expect((await today({ knee: "stop_legs" })).items.find((i) => i.exercise.pattern === "calf_raise")!.skipped).toBe(true);
  });
});
