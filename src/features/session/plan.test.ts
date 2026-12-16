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
    expect(t.warmup.options.map((o) => o.id)).not.toContain("rowing_warmup");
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

  test("levels (FB-003): same exercises; level picks the load column, first-week sets and rowing", () => {
    const at = (level: string, tier?: string) => buildToday({ ...base, profile: { ...profile, tier, level } as Profile, training: emptyTraining });
    const starting = at("starting", "tier_2");
    const strong = at("strong", "tier_1");
    expect(starting.items.map((i) => i.exercise.id)).toEqual(strong.items.map((i) => i.exercise.id));
    expect(starting.items[0]!.load).toBe(20);
    expect(at("steady", "tier_1").items[0]!.load).toBe(40);
    expect(starting.sets).toBe(2);
    expect(at("steady", "tier_1").sets).toBe(2);
    expect(strong.sets).toBe(3);
    expect(strong.warmup.options.map((o) => o.id)).toContain("rowing_warmup");
    expect(at("steady", "tier_1").warmup.options.map((o) => o.id)).not.toContain("rowing_warmup");
  });

  test("strong + low energy still drops a set", () => {
    const t = buildToday({ ...base, profile: { ...profile, level: "strong" } as Profile, training: emptyTraining, lowEnergy: true });
    expect(t.sets).toBe(2);
  });
});
