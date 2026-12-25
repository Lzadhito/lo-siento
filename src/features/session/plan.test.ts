import { describe, expect, test } from "vitest";
import type { Profile } from "../../data/types";
import { buildToday } from "./plan";
import { emptyTraining, type Training } from "./history";

const profile = { tier: "tier_1", sex: "M" } as Profile;
const base = { profile, now: "2026-12-16T05:00:00Z", lowEnergy: false, knee: "none" as const };
const row = { profile_id: "p", created_at: "", updated_at: "", deleted_at: null };

describe("buildToday", () => {
  test("first session: A, 2 sets, tier loads, five load exercises", () => {
    const t = buildToday({ ...base, training: emptyTraining });
    expect(t.template).toBe("A");
    expect(t.sets).toBe(2);
    expect(t.items.map((i) => i.exercise.id)).toEqual(["leg_press", "chest_press", "lat_pulldown", "glute_bridge", "farmer_carry"]);
    expect(t.items[0]!.load).toBe(40);
    expect(t.items[3]!.load).toBe("bodyweight");
    expect(t.warmup.recommended).toBe("bike_warmup");
    expect(t.warmup.options).toHaveLength(8);
  });

  test("tier_2 uses the lighter column and the recommended bodyweight option", () => {
    const b = buildToday({ ...base, profile: { ...profile, tier: "tier_2" } as Profile, training: { ...emptyTraining, sessions: [{ ...row, id: "s1", template: "A", variant: "full", started_at: "x", finished_at: "2026-12-14T05:00:00Z", soreness: 2, back_note: null }] }, now: "2026-12-21T05:00:00Z" });
    expect(b.template).toBe("B");
    expect(b.sets).toBe(3);
    expect(b.items[0]!.exercise.id).toBe("goblet_squat");
    expect(b.items[0]!.load).toBe("bodyweight");
  });

  test("saved load beats the starting load", () => {
    const training: Training = { ...emptyTraining, settings: [{ ...row, id: "x", exercise_id: "leg_press", current_weight_kg: 45, calibrated: true, seat_note: null, photo_path: null }] };
    expect(buildToday({ ...base, training }).items[0]!.load).toBe(45);
  });

  test("low energy removes a set; stop_legs skips leg exercises but keeps the rest", () => {
    const t = buildToday({ ...base, training: emptyTraining, lowEnergy: true, knee: "stop_legs" });
    expect(t.sets).toBe(1);
    expect(t.items.filter((i) => i.skipped).map((i) => i.exercise.id)).toEqual(["leg_press"]);
    expect(t.kneeMode).toBe(true);
    expect(t.warmup.recommended).toBe("recumbent_bike");
  });

  test("a hurt hand: gripping moves skip, the goblet squat turns hands-free, no bird dog or arm bike", () => {
    const a = buildToday({ ...base, training: emptyTraining, hand: "right" });
    expect(a.hand).toBe("right");
    expect(a.items.filter((i) => !i.skipped).map((i) => i.exercise.id)).toEqual(["leg_press", "glute_bridge"]);
    expect(a.core.exercises.map((e) => e.id)).toEqual(["curl_up", "side_plank"]);
    expect(a.warmup.options.map((o) => o.id)).not.toContain("arm_bike");
    expect(a.warmup.options.map((o) => o.id)).toEqual(["bike_warmup", "incline_walk", "recumbent_bike", "flat_walk", "stair_climber"]);
    const b = buildToday({ ...base, training: emptyTraining, hand: "both", focus: "legs" });
    const squat = b.items.find((i) => i.slot === "goblet_squat")!;
    expect(squat).toMatchObject({ skipped: false, swappedFrom: "goblet_squat", load: "bodyweight" });
    expect(squat.exercise.id).toBe("bodyweight_box_squat");
    expect(b.items.find((i) => i.slot === "suitcase_carry")!.skipped).toBe(true);
  });

  test("warm-ups (FB-002): a sore back hides rowing, a sore knee the stair climber, nothing else", () => {
    const all = buildToday({ ...base, training: emptyTraining }).warmup.options.map((o) => o.id);
    const back = buildToday({ ...base, training: emptyTraining, back: true }).warmup;
    expect(back.options.map((o) => o.id)).toEqual(all.filter((id) => id !== "rowing_warmup"));
    expect(back.recommended).toBe("recumbent_bike");
    const knee = buildToday({ ...base, training: emptyTraining, knee: "stop_legs" }).warmup;
    expect(knee.options.map((o) => o.id)).toEqual(all.filter((id) => id !== "stair_climber"));
  });

  test("levels (FB-003): same exercises; level picks the load column, first-week sets", () => {
    const at = (level: string, tier?: string) => buildToday({ ...base, profile: { ...profile, tier, level } as Profile, training: emptyTraining });
    const starting = at("starting", "tier_2");
    const strong = at("strong", "tier_1");
    expect(starting.items.map((i) => i.exercise.id)).toEqual(strong.items.map((i) => i.exercise.id));
    expect(starting.items[0]!.load).toBe(20);
    expect(at("steady", "tier_1").items[0]!.load).toBe(40);
    expect(starting.sets).toBe(2);
    expect(at("steady", "tier_1").sets).toBe(2);
    expect(strong.sets).toBe(3);
    // FB-002: the warm-up is a free pick at every level.
    for (const id of ["starting", "steady", "strong"]) expect(at(id).warmup.options).toHaveLength(8);
  });

  test("strong + low energy still drops a set", () => {
    const t = buildToday({ ...base, profile: { ...profile, level: "strong" } as Profile, training: emptyTraining, lowEnergy: true });
    expect(t.sets).toBe(2);
  });

  describe("focus sessions (FB-024)", () => {
    test("a focus list replaces the A/B exercises; the recommendation stays", () => {
      const t = buildToday({ ...base, training: emptyTraining, focus: "chest" });
      expect(t.template).toBe("A");
      expect(t.focus).toEqual({ id: "chest", name: "Chest" });
      expect(t.items.map((i) => i.exercise.id)).toEqual(["chest_press", "incline_pushup", "cable_chest_press", "lat_pulldown", "cable_row"]);
      expect(t.sets).toBe(2);
    });

    test("starting loads: program column for program moves, the replacement's own otherwise", () => {
      const t = buildToday({ ...base, training: emptyTraining, focus: "chest" });
      expect(t.items[0]!.load).toBe(20);
      expect(t.items[1]!.load).toBe("bodyweight");
      expect(t.items[2]!.load).toBe(10);
    });

    test("a saved load carries over into the focus list", () => {
      const training: Training = { ...emptyTraining, settings: [{ ...row, id: "x", exercise_id: "chest_press", current_weight_kg: 25, calibrated: true, seat_note: null, photo_path: null }] };
      expect(buildToday({ ...base, training, focus: "upper" }).items[0]!.load).toBe(25);
    });

    test("no focus is the recommended session, unknown ids too", () => {
      expect(buildToday({ ...base, training: emptyTraining, focus: null }).focus).toBeNull();
      expect(buildToday({ ...base, training: emptyTraining, focus: "nope" }).items[0]!.exercise.id).toBe("leg_press");
    });

    test("a finished focus session doesn't move A/B", () => {
      const sessions = [
        { ...row, id: "s1", template: "A" as const, variant: "full" as const, started_at: "x", finished_at: "2026-12-14T05:00:00Z", soreness: 2, back_note: null },
        { ...row, id: "s2", template: "B" as const, focus: "legs", variant: "full" as const, started_at: "x", finished_at: "2026-12-15T05:00:00Z", soreness: 2, back_note: null },
      ];
      expect(buildToday({ ...base, training: { ...emptyTraining, sessions } }).template).toBe("B");
    });

    test("short version keeps the first three of the focus list", () => {
      const t = buildToday({ ...base, training: emptyTraining, focus: "functional", short: true });
      expect(t.items.map((i) => i.exercise.id)).toEqual(["goblet_squat", "glute_bridge", "cable_row"]);
    });

    test("a swap onto an exercise already in the list doesn't show it twice", () => {
      const training: Training = { ...emptyTraining, swaps: [{ ...row, id: "w", from_exercise: "chest_press", to_exercise: "cable_chest_press", permanent: true, reason: "not_found", session_id: null } as never] };
      const ids = buildToday({ ...base, training, focus: "chest" }).items.map((i) => i.exercise.id);
      expect(ids.filter((x) => x === "cable_chest_press")).toHaveLength(1);
    });

    test("Core is a shorter list: bridge and two carries", () => {
      expect(buildToday({ ...base, training: emptyTraining, focus: "core" }).items.map((i) => i.exercise.id)).toEqual(["glute_bridge", "farmer_carry", "suitcase_carry"]);
    });
  });
});
