import { describe, expect, test } from "vitest";
import { targetFor } from "../features/session/plan";
import { patternFocus, slotVariants, missingMuscles, findExercise, allExercises, focusFor, focusSessions, focusIds, exercises, foods, homeMenus, wartegPacks, machines, packages, fullBody, photosFor, programs, programSwaps, replacements, sessionOrder, type Choice, type ProgramItem } from "./index";

// Mirrors docs/CONTENT.md. If this list changes, the app owner approved a new exercise (CLAUDE.md rule 5).
const ALLOWED_EXERCISE_IDS = [
  "leg_press", "chest_press", "lat_pulldown", "glute_bridge", "hip_thrust", "farmer_carry",
  "goblet_squat", "shoulder_press", "cable_row", "leg_curl", "suitcase_carry", "standing_calf_raise",
  "db_curl", "triceps_pushdown", "seated_lateral_raise", "reverse_fly", "db_shrug", "hip_abduction_machine", "hip_adduction_machine", "tibialis_raise",
  "curl_up", "side_plank", "bird_dog",
  "bike_warmup", "incline_walk", "recumbent_bike", "elliptical", "flat_walk", "arm_bike", "stair_climber", "rowing_warmup",
  "zone2_cardio",
  "easy_walk", "calf_stretch", "hamstring_stretch", "glute_stretch",
];

const isChoice = <T,>(v: T | Choice<T>): v is Choice<T> => typeof v === "object" && v !== null && "recommended" in v;
/** Every exercise id a slot can hold. */
const slotIds = (i: ProgramItem) => (isChoice(i.exercise) ? i.exercise.options : [i.exercise]);
/** The id shown by default: the recommended one for a choice. */
const slotId = (i: ProgramItem) => (isChoice(i.exercise) ? i.exercise.recommended : i.exercise);

// docs/CONTENT.md, "Not allowed in the first 4 weeks".
const NOT_AT_FIRST = /sit-?up|crunch|russian|deadlift|back squat|good morning|back extension|rdl|romanian/i;
// Never in the app. The other ones above exist since FB-019, only as heavy lifts that open later (RULES.md "Barbell").
const NEVER = /sit-?up|crunch|russian|good morning|back extension/i;

describe("content files", () => {
  test("every file loads through its schema", () => {
    expect(exercises.length).toBeGreaterThan(0);
    expect(programs.map((p) => p.id)).toEqual(["A", "B"]);
    expect(machines.length).toBeGreaterThan(0);
    expect(sessionOrder.core.exercise_ids).toHaveLength(3);
    expect(Array.isArray(replacements)).toBe(true);
    expect(Array.isArray(foods)).toBe(true);
  });

  test("ids are unique within each file", () => {
    for (const list of [exercises, machines, replacements, foods]) {
      const ids = list.map((x) => x.id);
      expect(new Set(ids).size).toBe(ids.length);
    }
  });

  test("references point at things that exist", () => {
    const exerciseIds = new Set(exercises.map((e) => e.id));
    const machineIds = new Set(machines.map((m) => m.id));
    for (const p of programs) for (const i of p.items) for (const id of slotIds(i)) expect(exerciseIds.has(id)).toBe(true);
    for (const e of exercises) if (e.machine_id) expect(machineIds.has(e.machine_id)).toBe(true);
    for (const m of machines) for (const id of m.exercise_ids) expect(allExercises.some((e) => e.id === id), id).toBe(true);
    for (const id of sessionOrder.warmup.options) expect(exerciseIds.has(id)).toBe(true);
    expect(exerciseIds.has(sessionOrder.cardio.exercise_id)).toBe(true);
    for (const id of sessionOrder.core.exercise_ids) expect(exerciseIds.has(id)).toBe(true);
  });
});

describe("programs match docs/CONTENT.md", () => {
  const byId = (id: string) => programs.find((p) => p.id === id)!;

  test("session A", () => {
    expect(byId("A").items.map(slotId)).toEqual([
      "leg_press", "chest_press", "lat_pulldown", "glute_bridge", "farmer_carry",
    ]);
    expect(byId("A").items.map((i) => i.start_load)).toEqual([
      { tier_1: 40, tier_2: 20 },
      { tier_1: 20, tier_2: 10 },
      { tier_1: 30, tier_2: 15 },
      { tier_1: "bodyweight", tier_2: "bodyweight" },
      { tier_1: 10, tier_2: 6 },
    ]);
  });

  test("session B", () => {
    expect(byId("B").items.map(slotId)).toEqual([
      "goblet_squat", "shoulder_press", "cable_row", "leg_curl", "suitcase_carry",
    ]);
    expect(byId("B").items.map((i) => i.start_load.tier_1)).toEqual([8, 10, 25, 15, 8]);
    expect(byId("B").items.slice(1).map((i) => i.start_load.tier_2)).toEqual([5, 15, 10, 5]);
  });

  test("every item has a load for tier_1 and tier_2", () => {
    for (const p of programs) for (const i of p.items) expect(Object.keys(i.start_load).sort()).toEqual(["tier_1", "tier_2"]);
  });

  test("hinge slot recommends the bridge, with the hip thrust as an option", () => {
    const hinge = byId("A").items[3]!.exercise;
    expect(isChoice(hinge)).toBe(true);
    expect(hinge).toMatchObject({ recommended: "glute_bridge", options: ["glute_bridge", "hip_thrust"] });
  });

  test("goblet squat on tier 2 recommends bodyweight, 4 kg is an option, marked as an assumption", () => {
    expect(byId("B").items[0]!.start_load.tier_2).toMatchObject({
      recommended: "bodyweight",
      options: ["bodyweight", 4],
      assumption: true,
    });
  });

  test("carries are timed and say per hand or per side", () => {
    expect(byId("A").items[4]!.target).toEqual({ reps: null, seconds: 30, per: "hand" });
    expect(byId("B").items[4]!.target).toEqual({ reps: null, seconds: 20, per: "side" });
  });

  test("load exercises target 10-12 reps", () => {
    for (const p of programs) for (const i of p.items.slice(0, 4)) expect(i.target).toEqual({ reps: { min: 10, max: 12 }, seconds: null, per: null });
  });

  test("warm-up is a choice of eight, easy bike recommended", () => {
    expect(sessionOrder.warmup.options).toHaveLength(8);
    expect(sessionOrder.warmup.recommended).toBe("bike_warmup");
  });

  test("warm-ups that strain a part are flagged, and rowing has a form tip", () => {
    const byExercise = (id: string) => exercises.find((e) => e.id === id)!;
    expect(byExercise("stair_climber").knee_heavy).toBe(true);
    expect(byExercise("rowing_warmup")).toMatchObject({ loads_back: true, uses_hands: true });
    expect(byExercise("rowing_warmup").cues).toHaveLength(1);
    const hands = sessionOrder.warmup.options.filter((id) => byExercise(id).uses_hands);
    expect(hands.sort()).toEqual(["arm_bike", "elliptical", "rowing_warmup"]);
  });

  test("the recommended warm-up is safe for everyone", () => {
    const recommended = exercises.find((e) => e.id === sessionOrder.warmup.recommended)!;
    expect(recommended.knee_heavy).toBeUndefined();
    expect(recommended.uses_hands).toBeUndefined();
    expect(recommended.loads_back).toBeUndefined();
  });

  test("every warm-up option is a warm-up exercise", () => {
    for (const id of sessionOrder.warmup.options) expect(exercises.find((e) => e.id === id)!.kind).toBe("warmup");
  });

  test("session order: warm-up, core, load, cardio", () => {
    expect(sessionOrder.warmup_minutes).toBe(5);
    expect(sessionOrder.core).toMatchObject({ rounds: 3, hold_seconds: 10 });
    expect(sessionOrder.cardio.minutes).toEqual({ min: 10, max: 15 });
  });
});

describe("only listed exercises exist (rule 5)", () => {
  test("exercise ids equal the docs/CONTENT.md list", () => {
    expect(exercises.map((e) => e.id).sort()).toEqual([...ALLOWED_EXERCISE_IDS].sort());
  });

  test("none of the banned first-4-weeks exercises are present", () => {
    for (const e of exercises) expect(`${e.id} ${e.name}`).not.toMatch(NOT_AT_FIRST);
  });

  test("the banned pattern catches what it should", () => {
    for (const name of ["Russian twist", "Deadlift", "Loaded sit-up", "Back squat", "RDL", "Good morning"]) {
      expect(name).toMatch(NOT_AT_FIRST);
    }
  });
});

describe("foods and replacements (rules 5 and 7)", () => {
  test("every food has a source or is marked unverified", () => {
    for (const f of foods) expect(f.source !== null || f.verified === false).toBe(true);
  });

  test("about 30 foods across places, ids unique, packs point at warteg foods", () => {
    expect(foods.length).toBeGreaterThanOrEqual(30);
    expect(new Set(foods.map((f) => f.id)).size).toBe(foods.length);
    for (const place of ["warteg", "minimarket", "kaki_lima", "padang", "ojol", "rumah"]) expect(foods.some((f) => f.place === place), place).toBe(true);
    for (const p of wartegPacks) for (const id of p.food_ids) expect(foods.find((f) => f.id === id)?.place, id).toBe("warteg");
    expect(wartegPacks).toHaveLength(3);
    expect(homeMenus).toHaveLength(3);
  });

  test("a replacement keeps its safety flags as an exercise", () => {
    for (const r of replacements) {
      const e = allExercises.find((x) => x.id === r.id)!;
      expect([e.uses_hands, e.loads_back], r.id).toEqual([r.uses_hands, r.loads_back]);
    }
  });

  test("only the listed heavy lifts and hardest core moves are not back-friendly, and they are flagged everywhere", () => {
    const heavy = ["ab_wheel", "back_squat", "barbell_row", "deadlift", "hanging_knee_raise", "overhead_press", "romanian_deadlift", "smith_romanian_deadlift", "smith_row", "smith_squat"];
    expect(replacements.filter((r) => !r.back_friendly).map((r) => r.id).sort()).toEqual(heavy);
    expect(allExercises.filter((e) => e.heavy_back).map((e) => e.id).sort()).toEqual(heavy);
    for (const e of allExercises) if (e.heavy_back) expect([e.loads_back, e.uses_hands], e.id).toEqual([true, true]);
  });

  test("the bench press starts with the safety pins (FB-019)", () => {
    expect(allExercises.find((e) => e.id === "barbell_bench_press")!.cues[0]).toMatch(/safety pins/);
  });

  const loadIds = exercises.filter((e) => e.kind === "load").map((e) => e.id);
  const optionsFor = (id: string) => [...(programSwaps[id] ?? []), ...replacements.filter((r) => r.replaces.includes(id)).map((r) => r.id)];

  test("replacements and swaps point at program exercises with the same pattern", () => {
    for (const r of replacements) for (const id of r.replaces) {
      expect(loadIds, `${r.id} replaces ${id}`).toContain(id);
      expect(exercises.find((e) => e.id === id)!.pattern).toBe(r.pattern);
    }
    for (const [from, tos] of Object.entries(programSwaps)) for (const to of tos) {
      expect(exercises.find((e) => e.id === from)!.pattern).toBe(exercises.find((e) => e.id === to)!.pattern);
    }
  });

  test("every replacement machine exists and replacements are not banned", () => {
    for (const r of replacements) {
      if (r.machine_id) expect(machines.map((m) => m.id)).toContain(r.machine_id);
      expect(r.name).not.toMatch(r.back_friendly ? NOT_AT_FIRST : NEVER);
    }
  });

  test("every program machine exercise has an option with no machine", () => {
    for (const id of loadIds.filter((i) => exercises.find((e) => e.id === i)!.machine_id !== null)) {
      const noMachine = optionsFor(id).some((o) => allExercises.find((e) => e.id === o)!.machine_id === null);
      expect(noMachine, id).toBe(true);
    }
  });

  test("ids are unique across exercises and replacements", () => {
    const ids = allExercises.map((e) => e.id);
    expect(new Set(ids).size).toBe(ids.length);
  });
});

test("every movement pattern has a muscle focus title (FB-014)", () => {
  for (const e of allExercises) if (e.pattern) expect(focusFor(e), e.id).toBeTruthy();
});

describe("focus sessions (FB-024)", () => {
  const approved = new Set(allExercises.filter((e) => e.kind === "load").map((e) => e.id));
  test("one list per focus id", () => expect(focusSessions.map((f) => f.id)).toEqual([...focusIds]));
  test("every exercise is an approved load exercise (rule 5), back-friendly except Powerlifting", () => {
    for (const f of focusSessions) {
      for (const i of f.items) {
        expect(approved.has(i.exercise), `${f.id}: ${i.exercise}`).toBe(true);
        const r = replacements.find((x) => x.id === i.exercise);
        if (r && f.id !== "powerlifting") expect(r.back_friendly, i.exercise).toBe(true);
      }
    }
  });
  test("no exercise twice in one list", () => {
    for (const f of focusSessions) expect(new Set(f.items.map((i) => i.exercise)).size, f.id).toBe(f.items.length);
  });
  test("each target is the exercise's own: seconds for carries and holds, reps for the rest", () => {
    for (const f of focusSessions) for (const i of f.items) expect(i.target, `${f.id}: ${i.exercise}`).toEqual(targetFor(i.exercise));
  });
});

describe("full body mix (FB-073)", () => {
  test("every slot of A and B has its own move first, and only back-friendly moves for the same muscle", () => {
    const slots = programs.flatMap((p) => p.items).map((i) => (typeof i.exercise === "string" ? i.exercise : i.exercise.recommended));
    expect(Object.keys(slotVariants).sort()).toEqual([...slots].sort());
    for (const [slot, ids] of Object.entries(slotVariants)) {
      expect(ids[0]).toBe(slot);
      for (const id of ids) expect(findExercise(id), id).toMatchObject({ pattern: findExercise(slot)!.pattern, kind: "load" });
    }
  });
  test("the missing muscles are all the ones A and B don't train", () => {
    const inProgram = new Set(Object.keys(slotVariants).map((id) => findExercise(id)!.pattern));
    const missing = Object.keys(patternFocus).filter((p) => !inProgram.has(p));
    expect(missingMuscles.flatMap((g) => Object.keys(g)).sort()).toEqual(missing.sort());
    for (const g of missingMuscles) for (const [pattern, ids] of Object.entries(g)) for (const id of ids) expect(findExercise(id)?.pattern, id).toBe(pattern);
  });
  test("nothing with a back pain chip, everything with a target and photos", () => {
    for (const id of [...Object.values(slotVariants), ...missingMuscles.flatMap((g) => Object.values(g))].flat()) {
      expect(findExercise(id)!.heavy_back, id).toBeUndefined();
      expect(targetFor(id), id).not.toBeNull();
      expect(photosFor(id), id).not.toBeNull();
    }
  });
});

describe("packages (FB-063)", () => {
  const sessions = packages.flatMap((p) => p.sessions);
  test("ids are unique, fit the database check, and don't clash with the single-day sessions", () => {
    const ids = [...sessions.map((s) => s.id), ...focusIds];
    expect(new Set(ids).size).toBe(ids.length);
    for (const p of packages) expect(p.id).toMatch(/^[a-z][a-z0-9_]{0,31}$/);
  });
  test("every session covers the body with five approved, back-friendly exercises", () => {
    for (const s of sessions) {
      const moves = s.items.map((i) => allExercises.find((e) => e.id === i.exercise)!);
      expect(new Set(moves).size, s.id).toBe(5);
      expect(moves.every((e) => e.kind === "load" && !e.heavy_back), s.id).toBe(true);
      const patterns = moves.map((e) => e.pattern!);
      expect([patterns[0], patterns[4]], s.id).toEqual(["squat", "carry"]);
      expect(patterns[1], s.id).toMatch(/hinge|knee_flexion/);
      expect(patterns[2], s.id).toMatch(/_push$/);
      expect(patterns[3], s.id).toMatch(/_pull$/);
      for (const i of s.items) expect(i.target, i.exercise).toEqual(targetFor(i.exercise));
    }
  });
  test("every card has a picture", () => {
    for (const c of [fullBody, ...packages, ...focusSessions]) expect(photosFor(c.photo), c.name).not.toBeNull();
  });
});
