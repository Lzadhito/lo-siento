import { describe, expect, test } from "vitest";
import {
  ExerciseSchema,
  FoodSchema,
  MachineSchema,
  ProgramSchema,
  ReplacementSchema,
} from "./schemas";

const exercise = {
  id: "leg_press",
  name: "Leg press",
  kind: "load",
  pattern: "squat",
  machine_id: "leg_press_machine",
  cues: ["Feet shoulder-width"],
  why: "Strong legs",
};

const food = {
  id: "white_rice_half",
  name: "White rice (half)",
  place: "warteg",
  portion: "1/2 plate",
  grams: 100,
  kcal: 130,
  protein_g: 2.7,
  price_idr: 4000,
  lighter_version: null,
  source: "TKPI 2017",
  verified: true,
};

describe("ExerciseSchema", () => {
  test("accepts a valid exercise", () => {
    expect(ExerciseSchema.safeParse(exercise).success).toBe(true);
  });

  test("rejects a missing required field and names it", () => {
    const { name: _name, ...broken } = exercise;
    const result = ExerciseSchema.safeParse(broken);
    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toContain("name");
  });

  test("rejects a wrong type", () => {
    expect(ExerciseSchema.safeParse({ ...exercise, cues: "not a list" }).success).toBe(false);
  });

  test("rejects an unknown field (typo guard)", () => {
    expect(ExerciseSchema.safeParse({ ...exercise, machin_id: "x" }).success).toBe(false);
  });

  test("a load exercise needs cues and a why line", () => {
    expect(ExerciseSchema.safeParse({ ...exercise, cues: [] }).success).toBe(false);
    expect(ExerciseSchema.safeParse({ ...exercise, why: null }).success).toBe(false);
  });
});

describe("ProgramSchema", () => {
  const item = {
    exercise_id: "leg_press",
    start_kg: { dito: 40, partner: 20 },
    reps: { min: 10, max: 12 },
    seconds: null,
    note: null,
  };

  test("accepts a valid program", () => {
    expect(ProgramSchema.safeParse({ id: "A", items: [item] }).success).toBe(true);
  });

  test("only A and B exist", () => {
    expect(ProgramSchema.safeParse({ id: "C", items: [item] }).success).toBe(false);
  });

  test("a negative starting load is rejected", () => {
    const bad = { ...item, start_kg: { dito: -5, partner: 20 } };
    expect(ProgramSchema.safeParse({ id: "A", items: [bad] }).success).toBe(false);
  });
});

describe("MachineSchema", () => {
  const machine = {
    id: "leg_press_machine",
    name_id: "Leg press",
    aliases: [],
    body_group: "legs",
    image: null,
    exercise_ids: ["leg_press"],
  };

  test("accepts a valid machine", () => {
    expect(MachineSchema.safeParse(machine).success).toBe(true);
  });

  test("rejects an unknown body group", () => {
    expect(MachineSchema.safeParse({ ...machine, body_group: "elbows" }).success).toBe(false);
  });
});

describe("ReplacementSchema", () => {
  const replacement = {
    id: "wall_sit",
    name: "Wall sit",
    pattern: "squat",
    muscles: ["quads"],
    machine_id: null,
    back_friendly: true,
    knee_friendly: true,
    cues: ["Back flat against the wall"],
    media: null,
  };

  test("accepts a back-friendly replacement", () => {
    expect(ReplacementSchema.safeParse(replacement).success).toBe(true);
  });

  test("rejects a replacement that is not back-friendly", () => {
    expect(ReplacementSchema.safeParse({ ...replacement, back_friendly: false }).success).toBe(false);
  });
});

describe("FoodSchema", () => {
  test("accepts a verified food with a source", () => {
    expect(FoodSchema.safeParse(food).success).toBe(true);
  });

  test("accepts an unsourced food only when marked unverified", () => {
    expect(FoodSchema.safeParse({ ...food, source: null, verified: false }).success).toBe(true);
  });

  test("rejects an unsourced food that is marked verified", () => {
    expect(FoodSchema.safeParse({ ...food, source: null, verified: true }).success).toBe(false);
    expect(FoodSchema.safeParse({ ...food, source: "", verified: true }).success).toBe(false);
  });

  test("rejects a food with no source field at all", () => {
    const { source: _source, ...noSource } = food;
    expect(FoodSchema.safeParse(noSource).success).toBe(false);
  });

  test("rejects an unknown place", () => {
    expect(FoodSchema.safeParse({ ...food, place: "moon" }).success).toBe(false);
  });
});
