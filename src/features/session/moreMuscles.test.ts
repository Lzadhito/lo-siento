import { beforeEach, describe, expect, test } from "vitest";
import { exercises, findExercise, replacements } from "../../content";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { finishSession, logSet, startSession } from "./actions";
import { readTraining } from "./history";
import { buildToday, startLoadFor, targetFor, type TodayInput } from "./plan";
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
const ids = (l: { id: string }[]) => l.map((e) => e.id);
const press = findExercise("chest_press")!;
const patterns = ["elbow_flexion", "elbow_extension", "side_raise", "rear_fly", "shrug", "hip_abduction", "hip_adduction", "toe_raise"];

describe("more muscles (FB-068)", () => {
  test("Arms takes turns, each move at its own start weight", async () => {
    const t = await today({ focus: "arms" });
    expect(t.items.map((i) => [i.exercise.id, i.load])).toEqual([["db_curl", 6], ["triceps_pushdown", 10], ["hammer_curl", 6], ["lying_triceps_extension", 4], ["farmer_carry", 10]]);
  });

  test("Upper body has a curl and a pushdown", async () => {
    expect(ids((await today({ focus: "upper" })).items.map((i) => i.exercise))).toEqual(expect.arrayContaining(["db_curl", "triceps_pushdown"]));
  });

  test("a sore back trades the standing arm moves for supported ones, without doubles", async () => {
    const items = (await today({ focus: "arms", back: true })).items.filter((i) => !i.skipped);
    for (const i of items) expect(i.exercise.loads_back, i.exercise.id).toBeUndefined();
    expect(new Set(ids(items.map((i) => i.exercise))).size).toBe(items.length);
    expect(ids(items.map((i) => i.exercise))).toEqual(expect.arrayContaining(["db_curl", "lying_triceps_extension"]));
  });

  test("Swap has every new group, and each move has its own start weight and reps", async () => {
    const t = await readTraining(profile.id);
    expect(swapGroups(t, press, { kneeMode: false }).map((g) => g.pattern)).toEqual(expect.arrayContaining(patterns));
    const moves = [...exercises, ...replacements].filter((e) => e.pattern && patterns.includes(e.pattern));
    expect(moves).toHaveLength(27);
    for (const e of moves) {
      expect(targetFor(e.id)?.reps, e.id).toEqual(e.id === "bench_dip" ? { min: 6, max: 10 } : { min: 10, max: 12 });
      expect(startLoadFor("tier_1", e.id), e.id).toBe(e.start_load!["tier_1"]);
    }
  });

  test("a base move swapped into a carry counts reps, at its own weight", async () => {
    const s = await startSession(profile, "A", false, "full", "upper");
    await swapToday(profile, s.id, "farmer_carry", "seated_lateral_raise", "bored");
    expect((await today({ sessionId: s.id, focus: "upper" })).items.find((i) => i.slot === "farmer_carry")).toMatchObject({ load: 4, target: { reps: { min: 10, max: 12 }, seconds: null } });
  });

  test("a resting knee drops hips, inner thighs and shins; a hurt hand drops the gripping groups", async () => {
    const t = await readTraining(profile.id);
    for (const p of ["hip_abduction", "hip_adduction", "toe_raise"]) expect(offersFor(t, p, press, { kneeMode: true, restLegs: true }), p).toEqual([]);
    for (const p of patterns.slice(0, 5)) expect(offersFor(t, p, press, { kneeMode: false, avoid: { hand: "both", back: false } }), p).toEqual([]);
  });

  test("a weak muscle that no session has joins the next recommended session", async () => {
    const s = await startSession(profile, "A", false, "full", null);
    await logSet(profile, s.id, "seated_lateral_raise", "side_raise", 1, 4, 12, null);
    await finishSession(profile, s.id, 1, ["side_raise"]);
    const next = await today();
    expect(next.items.find((i) => i.exercise.id === "seated_lateral_raise")).toMatchObject({ pushed: true, load: 4, sets: next.sets + 1 });
  });
});
