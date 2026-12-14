import { describe, expect, test } from "vitest";
import { exercises, foods, machines, programs, replacements, sessionOrder } from "./index";

// Mirrors docs/CONTENT.md. If this list changes, Dito approved a new exercise (CLAUDE.md rule 5).
const ALLOWED_EXERCISE_IDS = [
  "leg_press", "chest_press", "lat_pulldown", "glute_bridge", "farmer_carry",
  "goblet_squat", "shoulder_press", "cable_row", "leg_curl", "suitcase_carry",
  "curl_up", "side_plank", "bird_dog",
  "bike_warmup", "zone2_cardio",
];

// docs/CONTENT.md, "Not allowed in the first 4 weeks".
const BANNED = /sit-?up|crunch|russian|deadlift|back squat|good morning|back extension|rdl|romanian/i;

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
    for (const p of programs) for (const i of p.items) expect(exerciseIds.has(i.exercise_id)).toBe(true);
    for (const e of exercises) if (e.machine_id) expect(machineIds.has(e.machine_id)).toBe(true);
    for (const m of machines) for (const id of m.exercise_ids) expect(exerciseIds.has(id)).toBe(true);
    expect(exerciseIds.has(sessionOrder.warmup_exercise_id)).toBe(true);
    expect(exerciseIds.has(sessionOrder.cardio.exercise_id)).toBe(true);
    for (const id of sessionOrder.core.exercise_ids) expect(exerciseIds.has(id)).toBe(true);
  });
});

describe("programs match docs/CONTENT.md", () => {
  const byId = (id: string) => programs.find((p) => p.id === id)!;

  test("session A", () => {
    expect(byId("A").items.map((i) => i.exercise_id)).toEqual([
      "leg_press", "chest_press", "lat_pulldown", "glute_bridge", "farmer_carry",
    ]);
    expect(byId("A").items.map((i) => i.start_kg)).toEqual([
      { dito: 40, partner: 20 },
      { dito: 20, partner: 10 },
      { dito: 30, partner: 15 },
      { dito: null, partner: null },
      { dito: 10, partner: 6 },
    ]);
  });

  test("session B", () => {
    expect(byId("B").items.map((i) => i.exercise_id)).toEqual([
      "goblet_squat", "shoulder_press", "cable_row", "leg_curl", "suitcase_carry",
    ]);
    expect(byId("B").items.map((i) => i.start_kg)).toEqual([
      { dito: 8, partner: 4 },
      { dito: 10, partner: 5 },
      { dito: 25, partner: 15 },
      { dito: 15, partner: 10 },
      { dito: 8, partner: 5 },
    ]);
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
    for (const e of exercises) expect(`${e.id} ${e.name}`).not.toMatch(BANNED);
  });

  test("the banned pattern catches what it should", () => {
    for (const name of ["Russian twist", "Deadlift", "Loaded sit-up", "Back squat", "RDL", "Good morning"]) {
      expect(name).toMatch(BANNED);
    }
  });
});

describe("foods and replacements (rules 5 and 7)", () => {
  test("every food has a source or is marked unverified", () => {
    for (const f of foods) expect(f.source !== null || f.verified === false).toBe(true);
  });

  test("every replacement is back-friendly", () => {
    for (const r of replacements) expect(r.back_friendly).toBe(true);
  });
});
