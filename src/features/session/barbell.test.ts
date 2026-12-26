import { beforeEach, describe, expect, test } from "vitest";
import { db } from "../../data/db";
import { create } from "../../data/repo";
import type { Profile } from "../../data/types";
import { saveBackSafe, saveScreening } from "./actions";
import { backSafeNow, emptyTraining, hasScreening, heavyLiftsNow, readTraining, type Training } from "./history";
import { buildToday } from "./plan";

// FB-019: the barbell sessions, and who sees the heavy lifts.
const strong = { tier: "tier_1", level: "strong", sex: "M" } as Profile;
const base = { profile: strong, now: "2026-12-16T05:00:00Z", lowEnergy: false, knee: "none" as const, training: emptyTraining };
const row = { profile_id: "p", created_at: "2026-12-10T00:00:00Z", updated_at: "2026-12-10T00:00:00Z", deleted_at: null };
const on = (t: ReturnType<typeof buildToday>) => t.items.filter((i) => !i.skipped).map((i) => i.exercise.id);
const backSafe: Training = { ...emptyTraining, pains: [{ ...row, id: "b", session_id: null, area: "back_safe", score: 3, sharp: false, swelling: false, unstable: false }] };

describe("barbell sessions", () => {
  test("Powerlifting: the big three plus a press and a row, bar included in the load", () => {
    const t = buildToday({ ...base, focus: "powerlifting" });
    expect(on(t)).toEqual(["back_squat", "barbell_bench_press", "deadlift", "overhead_press", "bar_row"]);
    expect(t.items.map((i) => i.load)).toEqual([20, 20, 40, 15, "bodyweight"]);
    expect(t.items.every((i) => i.kind === "barbell")).toBe(true);
  });

  test("Barbell is the same with back-safe moves on", () => {
    const list = ["landmine_squat", "barbell_bench_press", "bar_row", "glute_bridge", "landmine_press"];
    expect(on(buildToday({ ...base, focus: "barbell" }))).toEqual(list);
    expect(on(buildToday({ ...base, training: backSafe, focus: "barbell" }))).toEqual(list);
  });

  test("a sore back: supported stand-ins, no landmine press", () => {
    expect(on(buildToday({ ...base, focus: "barbell", back: true }))).toEqual(["bodyweight_box_squat", "barbell_bench_press", "chest_supported_db_row", "glute_bridge"]);
  });

  test("resting legs skip the landmine squat only", () => {
    expect(on(buildToday({ ...base, focus: "barbell", knee: "stop_legs" }))).toEqual(["barbell_bench_press", "bar_row", "glute_bridge", "landmine_press"]);
  });

  test("back-safe switched on during a Powerlifting session takes the heavy lifts out", () => {
    const t = buildToday({ ...base, training: backSafe, focus: "powerlifting" });
    expect(t.items.filter((i) => !i.skipped && i.exercise.heavy_back)).toEqual([]);
  });

  test("a permanent swap to a heavy lift doesn't outlive back-safe moves", () => {
    const swap = { ...row, id: "s", session_id: null, from_exercise: "leg_press", to_exercise: "back_squat", reason: "not_found", permanent: true } as unknown as Training["swaps"][number];
    const squat = (t: Training) => buildToday({ ...base, training: { ...t, swaps: [swap] } }).items.find((i) => i.slot === "leg_press")!.exercise;
    expect(squat(emptyTraining).id).toBe("back_squat");
    expect(squat(backSafe).heavy_back).toBeUndefined();
  });

  test("the hip thrust carries a bar, but not on a sore back or hand day", () => {
    const s = { ...row, id: "s1", template: "A" as const, variant: "full" as const, started_at: "2026-12-14T04:00:00Z", finished_at: "2026-12-14T05:00:00Z", soreness: null, back_note: null };
    const sets = [{ ...row, id: "x", session_id: "s1", exercise_id: "glute_bridge", pattern: "hinge", set_no: 1, weight_kg: null, reps: 12, reps_in_reserve: 3 }];
    const training = { ...emptyTraining, sessions: [s], sets };
    const glute = (o: object) => buildToday({ ...base, training, focus: "barbell", ...o }).items.find((i) => i.slot === "glute_bridge")!;
    expect(glute({})).toMatchObject({ kind: "barbell", load: "bodyweight" });
    expect(glute({}).exercise.id).toBe("hip_thrust");
    expect(glute({ back: true }).exercise.id).toBe("glute_bridge");
  });
});

describe("back-safe moves", () => {
  let profile: Profile;
  beforeEach(async () => {
    await Promise.all([...db.tables].map((t) => t.clear()));
    profile = await create("profiles", {
      user_id: null, household_id: null, display_name: "Sam", sex: "M", birth_year: 1990, height_cm: 170, weight_kg: 70,
      activity_factor: 1.375, sessions_per_week: 3, tier: "tier_1", level: "strong", is_pregnant_or_breastfeeding: false, share_with_partner: false,
    });
  });
  const pause = () => new Promise((r) => setTimeout(r, 5));

  test("starts from 'Back problems' in the screening, and the switch wins from then on", async () => {
    expect(heavyLiftsNow(await readTraining(profile.id), profile, new Date().toISOString())).toBe("open");
    await saveScreening(profile, { back: true, knee: false });
    expect(heavyLiftsNow(await readTraining(profile.id), profile, new Date().toISOString())).toBe("back_safe");
    await pause();
    await saveBackSafe(profile, false);
    expect(backSafeNow(await readTraining(profile.id))).toBe(false);
    await pause();
    await saveBackSafe(profile, true);
    expect(backSafeNow(await readTraining(profile.id))).toBe(true);
  });

  test("using the switch doesn't skip the first screening", async () => {
    await saveBackSafe(profile, true);
    expect(hasScreening(await readTraining(profile.id))).toBe(false);
  });
});
