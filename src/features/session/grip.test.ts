import { describe, expect, test } from "vitest";
import { allExercises, findExercise } from "../../content";
import type { Profile } from "../../data/types";
import { emptyTraining } from "./history";
import { buildToday, isBodyweightOnly, isTimed } from "./plan";
import { offersFor } from "./swap";

// FB-040: more grip and core moves, in Swap and in the Core and Grip & core sessions.
const profile = { tier: "tier_1", level: "steady", sex: "M" } as Profile;
const base = { profile, now: "2026-12-16T05:00:00Z", lowEnergy: false, knee: "none" as const, training: emptyTraining };
const on = (t: ReturnType<typeof buildToday>) => t.items.filter((i) => !i.skipped).map((i) => i.exercise.id);
const farmer = findExercise("farmer_carry")!;
const offers = (avoid?: object) => offersFor(emptyTraining, "carry", farmer, { kneeMode: false, avoid: { hand: "none", back: false, ...avoid } }).map((e) => e.id);

describe("grip and core", () => {
  test("Grip & core: loads and targets per move", () => {
    const t = buildToday({ ...base, focus: "grip" });
    expect(on(t)).toEqual(["farmer_carry", "dead_bug", "dead_hang", "pallof_press", "wrist_curl"]);
    expect(t.items.map((i) => i.load)).toEqual([10, "bodyweight", "bodyweight", 5, 4]);
    expect(t.items.map((i) => i.startReps[0])).toEqual([30, 10, 20, 10, 10]);
  });

  test("a sore back keeps what is lying or seated", () => {
    expect(on(buildToday({ ...base, focus: "grip", back: true }))).toEqual(["dead_bug", "wrist_curl"]);
    expect(on(buildToday({ ...base, focus: "core", back: true }))).toEqual(["glute_bridge", "dead_bug"]);
  });

  test("a hurt hand leaves the hands-free core moves", () => {
    expect(on(buildToday({ ...base, focus: "core", hand: "both" }))).toEqual(["glute_bridge", "dead_bug", "plank"]);
  });

  test("holds are timed, wrist curls and the Pallof press count reps and weight", () => {
    const timed = allExercises.filter((e) => e.kind === "load" && isTimed(e)).map((e) => e.id);
    expect(timed.sort()).toEqual(["dead_hang", "farmer_carry", "front_hug_carry", "plank", "plate_pinch", "suitcase_carry"]);
    for (const id of ["wrist_curl", "reverse_wrist_curl", "pallof_press", "plate_pinch"]) expect(isBodyweightOnly(id), id).toBe(false);
  });

  test("Swap shows the whole group, the two that are not back-safe too, except when pregnant or breastfeeding", () => {
    const all = ["suitcase_carry", "dead_bug", "dead_hang", "plank", "plate_pinch", "pallof_press", "wrist_curl", "reverse_wrist_curl", "front_hug_carry"];
    expect(offers().sort()).toEqual([...all, "hanging_knee_raise", "ab_wheel"].sort());
    expect(offers({ noHeavy: true }).sort()).toEqual([...all].sort());
    expect(offers({ back: true })).toEqual(["dead_bug", "wrist_curl", "reverse_wrist_curl"]);
  });
});
