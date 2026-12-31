import { describe, expect, test } from "vitest";
import type { Profile } from "../../data/types";
import { buildToday } from "./plan";
import { emptyTraining, type Training } from "./history";

const profile = { tier: "tier_1", sex: "M" } as Profile;
const base = { profile, now: "2026-12-16T05:00:00Z", lowEnergy: false, knee: "none" as const };
const row = { profile_id: "p", created_at: "", updated_at: "", deleted_at: null };

describe("buildToday", () => {
  test("first session: A, 2 sets, tier loads, seven load exercises", () => {
    const t = buildToday({ ...base, training: emptyTraining });
    expect(t.template).toBe("A");
    expect(t.sets).toBe(2);
    expect(t.items.map((i) => i.exercise.id)).toEqual(["leg_press", "chest_press", "chest_supported_db_row", "leg_curl", "shoulder_press", "standing_calf_raise", "db_curl"]);
    expect(t.items[0]!.load).toBe(40);
    expect(t.items[5]!.load).toBe("bodyweight");
    expect(t.warmup.recommended).toBe("bike_warmup");
    expect(t.warmup.options).toHaveLength(8);
  });

  test("tier_2 uses the lighter column and the recommended bodyweight option", () => {
    const b = buildToday({ ...base, profile: { ...profile, tier: "tier_2" } as Profile, training: { ...emptyTraining, sessions: [{ ...row, id: "s1", template: "A", variant: "full", started_at: "2026-12-14T00:00:00Z", finished_at: "2026-12-14T05:00:00Z", soreness: 2, back_note: null }] }, now: "2026-12-21T05:00:00Z" });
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
    expect(t.items.filter((i) => i.skipped).map((i) => i.exercise.id)).toEqual(["leg_press", "leg_curl", "standing_calf_raise"]);
    expect(t.kneeMode).toBe(true);
    expect(t.warmup.recommended).toBe("recumbent_bike");
  });

  test("a hurt hand: gripping moves skip, the goblet squat turns hands-free, no bird dog or arm bike", () => {
    const a = buildToday({ ...base, training: emptyTraining, hand: "right" });
    expect(a.hand).toBe("right");
    expect(a.items.filter((i) => !i.skipped).map((i) => i.exercise.id)).toEqual(["leg_press", "leg_curl", "standing_calf_raise"]);
    expect(a.core.exercises.map((e) => e.id)).toEqual(["curl_up", "side_plank"]);
    expect(a.warmup.options.map((o) => o.id)).not.toContain("arm_bike");
    expect(a.warmup.options.map((o) => o.id)).toEqual(["bike_warmup", "incline_walk", "recumbent_bike", "flat_walk", "stair_climber"]);
    const b = buildToday({ ...base, training: emptyTraining, hand: "both", focus: "legs" });
    const squat = b.items.find((i) => i.slot === "goblet_squat")!;
    expect(squat).toMatchObject({ skipped: false, swappedFrom: "goblet_squat", load: "bodyweight" });
    expect(squat.exercise.id).toBe("bodyweight_box_squat");
    // FB-040: the dead bug stands in for a carry, in reps instead of seconds.
    expect(b.items.find((i) => i.slot === "suitcase_carry")).toMatchObject({ skipped: false, exercise: { id: "dead_bug" }, target: { seconds: null }, load: "bodyweight", startReps: [10, 10] });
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
        { ...row, id: "s1", template: "A" as const, variant: "full" as const, started_at: "2026-12-14T00:00:00Z", finished_at: "2026-12-14T05:00:00Z", soreness: 2, back_note: null },
        { ...row, id: "s2", template: "B" as const, focus: "legs", variant: "full" as const, started_at: "2026-12-14T00:00:00Z", finished_at: "2026-12-15T05:00:00Z", soreness: 2, back_note: null },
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

    test("Core (FB-040): bridge, then moves that resist arching, twisting and leaning", () => {
      expect(buildToday({ ...base, training: emptyTraining, focus: "core" }).items.map((i) => i.exercise.id)).toEqual(["glute_bridge", "dead_bug", "pallof_press", "plank", "suitcase_carry"]);
    });
  });
});

describe("weak muscles (FB-015)", () => {
  const marked = (patterns: string[], id = "s1", template: "A" | "B" = "B") => ({ ...row, id, template, variant: "full" as const, started_at: "2026-12-14T00:00:00Z", finished_at: `2026-12-14T0${id.at(-1)}:00:00Z`, soreness: 1, back_note: null, weak_muscles: patterns });
  const logged = (session: string, exerciseId: string, pattern: string, n: number) =>
    Array.from({ length: n }, (_, i) => ({ ...row, id: `${session}${exerciseId}${i}`, session_id: session, exercise_id: exerciseId, pattern, set_no: i + 1, weight_kg: 20, reps: 10, reps_in_reserve: 2 }));
  const chestWeak: Training = { ...emptyTraining, sessions: [marked(["horizontal_push"])], sets: logged("s1", "chest_press", "horizontal_push", 2) };
  const chest = (t: ReturnType<typeof buildToday>) => t.items.find((i) => i.exercise.pattern === "horizontal_push");

  test("an exercise already in the session gets one more set", () => {
    const t = buildToday({ ...base, training: chestWeak });
    expect(chest(t)).toMatchObject({ pushed: true, sets: t.sets + 1 });
    expect(t.items.filter((i) => i.pushed)).toHaveLength(1);
  });

  test("a session without that muscle gets the exercise added", () => {
    const b: Training = { ...emptyTraining, sessions: [marked(["vertical_push"], "s1", "A")], sets: logged("s1", "shoulder_press", "vertical_push", 2) };
    const t = buildToday({ ...base, training: b });
    expect(t.template).toBe("B");
    expect(t.items).toHaveLength(8);
    expect(t.items.find((i) => i.exercise.pattern === "vertical_push")).toMatchObject({ pushed: true });
    expect(buildToday({ ...base, training: b, short: true }).items).toHaveLength(3);
    expect(buildToday({ ...base, training: b, focus: "legs" }).items).toHaveLength(6);
  });

  test("the extra set doesn't stack, and goes once the mark is cleared", () => {
    const after = (patterns: string[]): Training => ({
      ...chestWeak,
      sessions: [marked(["horizontal_push"]), marked(patterns, "s2")],
      sets: [...chestWeak.sets, ...logged("s2", "chest_press", "horizontal_push", 3)],
    });
    const still = buildToday({ ...base, training: after(["horizontal_push"]) });
    expect(chest(still)!.sets).toBe(still.sets + 1);
    const cleared = buildToday({ ...base, training: after([]) });
    expect(chest(cleared)!.sets).toBe(cleared.sets);
  });
});

describe("last time (FB-016, FB-017)", () => {
  const session = { ...row, id: "s1", template: "A" as const, variant: "full" as const, started_at: "2026-12-14T00:00:00Z", finished_at: "2026-12-14T05:00:00Z", soreness: 2, back_note: null };
  const set = (n: number, reps: number, id = "leg_press") => ({ ...row, id: `${id}${n}`, session_id: "s1", exercise_id: id, pattern: "squat", set_no: n, weight_kg: 40, reps, reps_in_reserve: 2 });
  const training: Training = {
    ...emptyTraining,
    sessions: [session],
    sets: [set(1, 12), set(2, 11), set(3, 10), set(4, 10)],
    settings: [{ ...row, id: "x", exercise_id: "leg_press", current_weight_kg: 40, calibrated: true, seat_note: null, photo_path: null, updated_at: "2026-12-14T05:00:00Z" }],
  };
  const leg = (o: Partial<Parameters<typeof buildToday>[0]> = {}) => buildToday({ ...base, training, focus: "legs", ...o }).items[0]!;

  test("reps and an added set start from last time", () => {
    expect(leg()).toMatchObject({ sets: 4, startReps: [12, 11, 10, 10], load: 40 });
  });
  test("low energy uses the planned count", () => {
    expect(leg({ lowEnergy: true }).sets).toBe(1);
  });
  test("over 2 weeks off eases the saved load and starts again at 2 sets of 10", () => {
    expect(leg({ now: "2027-01-05T05:00:00Z" })).toMatchObject({ load: 35, sets: 2, startReps: [10, 10] });
  });
  test("a swapped-in exercise has its own history", () => {
    const swapped = { ...training, swaps: [{ ...row, id: "w", session_id: "o", from_exercise: "leg_press", to_exercise: "goblet_squat", reason: "busy" as const }] };
    const item = buildToday({ ...base, training: swapped, sessionId: "o" }).items.find((i) => i.slot === "leg_press");
    expect(item?.last ?? null).toBeNull();
  });
});

describe("shorter week (FB-039)", () => {
  // Monday is 14 Dec 2026; 4 a week, one session on Tuesday, today is Saturday.
  const four = { ...profile, sessions_per_week: 4 } as Profile;
  const done = (id: string, day: string, focus?: string) => ({ ...row, id, template: "A" as const, variant: "full" as const, focus, started_at: `2026-12-${day}T03:00:00Z`, finished_at: `2026-12-${day}T04:00:00Z`, soreness: 1, back_note: null });
  const logged = (session: string, exerciseId: string, pattern: string, n: number) =>
    Array.from({ length: n }, (_, i) => ({ ...row, id: `${session}${exerciseId}${i}`, session_id: session, exercise_id: exerciseId, pattern, set_no: i + 1, weight_kg: 20, reps: 10, reps_in_reserve: 2 }));
  const full = (id: string) => [...logged(id, "leg_press", "squat", 3), ...logged(id, "chest_press", "horizontal_push", 3)];
  const training: Training = { ...emptyTraining, sessions: [done("s1", "08"), done("s2", "15")], sets: [...full("s1"), ...full("s2")] };
  const day = { ...base, profile: four, training, now: "2026-12-19T05:00:00Z", focus: "upper" };
  const extras = (t: ReturnType<typeof buildToday>) => t.items.filter((i) => i.extra).map((i) => [i.exercise.id, i.sets]);

  test("the recommended half gets one extra set on the main lifts, not on the carry", () => {
    expect(extras(buildToday(day))).toEqual([["chest_press", 4], ["lat_pulldown", 4], ["shoulder_press", 4], ["cable_row", 4], ["db_curl", 4], ["triceps_pushdown", 4]]);
  });
  test("the person's own pick, the short version and rough days get none", () => {
    for (const o of [{ focus: "chest" }, { focus: null }, { short: true }, { lowEnergy: true }, { back: true }]) expect(extras(buildToday({ ...day, ...o }))).toEqual([]);
  });
  test("a knee ache keeps the legs at the plan", () => {
    const sat = { ...training, sessions: [...training.sessions, done("s3", "19", "upper")], sets: [...training.sets, ...logged("s3", "chest_press", "horizontal_push", 4)] };
    const sunday = { ...day, training: sat, now: "2026-12-20T05:00:00Z", focus: "legs" };
    expect(extras(buildToday(sunday))).toHaveLength(5);
    expect(extras(buildToday({ ...sunday, knee: "friendly" }))).toEqual([]);
  });
  test("an open session keeps its extra sets past midnight", () => {
    const open = { ...training, sessions: [...training.sessions, { ...done("o", "19", "upper"), finished_at: null }] };
    expect(extras(buildToday({ ...day, training: open, sessionId: "o", now: "2026-12-20T18:00:00Z" }))).toHaveLength(6);
  });
  test("the extra set is gone the next week, a set the person added stays", () => {
    const after = (n: number) => {
      const t = { ...training, sessions: [...training.sessions, done("s3", "19", "upper")], sets: [...training.sets, ...logged("s3", "chest_press", "horizontal_push", n)] };
      return buildToday({ ...day, training: t, now: "2026-12-22T05:00:00Z" }).items[0]!.sets;
    };
    expect(after(4)).toBe(3);
    expect(after(5)).toBe(4);
  });
});
