import { describe, expect, test } from "vitest";
import type { Profile } from "../../data/types";
import { emptyTraining, hasScreening, type Training } from "./history";
import { buildToday } from "./plan";

// FB-019: the barbell sessions, and the moves that are not back-safe.
const person = { tier: "tier_1", level: "starting", sex: "M" } as Profile;
const base = { profile: person, now: "2026-12-16T05:00:00Z", lowEnergy: false, knee: "none" as const, training: emptyTraining };
const row = { profile_id: "p", created_at: "2026-12-10T00:00:00Z", updated_at: "2026-12-10T00:00:00Z", deleted_at: null };
const on = (t: ReturnType<typeof buildToday>) => t.items.filter((i) => !i.skipped).map((i) => i.exercise.id);
const pregnant = { ...person, sex: "F", is_pregnant_or_breastfeeding: true } as Profile;

describe("barbell sessions", () => {
  test("Powerlifting: the big three plus a press and a row, bar included in the load", () => {
    const t = buildToday({ ...base, focus: "powerlifting" });
    expect(on(t)).toEqual(["back_squat", "barbell_bench_press", "deadlift", "overhead_press", "bar_row"]);
    expect(t.items.map((i) => i.load)).toEqual([10, 10, 20, 10, "bodyweight"]);
    expect(t.items.every((i) => i.kind === "barbell")).toBe(true);
  });

  test("Barbell is the same while pregnant or breastfeeding", () => {
    const list = ["landmine_squat", "barbell_bench_press", "bar_row", "glute_bridge", "landmine_press"];
    expect(on(buildToday({ ...base, focus: "barbell" }))).toEqual(list);
    expect(on(buildToday({ ...base, profile: pregnant, focus: "barbell" }))).toEqual(list);
  });

  test("a sore back: supported stand-ins, no landmine press", () => {
    expect(on(buildToday({ ...base, focus: "barbell", back: true }))).toEqual(["bodyweight_box_squat", "barbell_bench_press", "chest_supported_db_row", "glute_bridge"]);
  });

  test("resting legs skip the landmine squat only", () => {
    expect(on(buildToday({ ...base, focus: "barbell", knee: "stop_legs" }))).toEqual(["barbell_bench_press", "bar_row", "glute_bridge", "landmine_press"]);
  });

  test("pregnant or breastfeeding: no heavy lifts, even in an open Powerlifting session", () => {
    const t = buildToday({ ...base, profile: pregnant, focus: "powerlifting" });
    expect(t.items.filter((i) => !i.skipped && i.exercise.heavy_back)).toEqual([]);
  });

  test("a heavy lift picked in Swap stays in the session, from the first day and with old back problems", () => {
    const pain = { ...row, id: "b", session_id: null, area: "back", score: 3, sharp: false, swelling: false, unstable: false };
    const swap = { ...row, id: "w", session_id: "s1", from_exercise: "leg_press", to_exercise: "back_squat", reason: "bored" } as unknown as Training["swaps"][number];
    const t = buildToday({ ...base, training: { ...emptyTraining, pains: [pain], swaps: [swap] }, sessionId: "s1" });
    expect(t.items.find((i) => i.slot === "leg_press")).toMatchObject({ skipped: false, exercise: { id: "back_squat", heavy_back: true } });
    // Pain today still wins: the quick check's "Back hurts" keeps its own rule.
    const sore = buildToday({ ...base, training: { ...emptyTraining, swaps: [swap] }, sessionId: "s1", back: true });
    expect(sore.items.find((i) => i.slot === "leg_press")!.exercise.heavy_back).toBeUndefined();
  });

  test("rows from the old back-safe switch don't count as the first screening", () => {
    const old = { ...row, id: "o", session_id: null, area: "back_safe", score: 3, sharp: false, swelling: false, unstable: false };
    expect(hasScreening({ ...emptyTraining, pains: [old] })).toBe(false);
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
