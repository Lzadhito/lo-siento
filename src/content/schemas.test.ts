import { describe, expect, test } from "vitest";
import { z } from "zod";
import {
  choice,
  ExerciseSchema,
  FoodSchema,
  MachineSchema,
  ProgramSchema,
  ReplacementSchema,
  SessionOrderSchema,
  StartLoadSchema,
  TargetSchema,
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

describe("choice", () => {
  const ExerciseChoice = choice(z.string());

  test("accepts a recommended value that is one of the options", () => {
    expect(ExerciseChoice.safeParse({ recommended: "a", options: ["a", "b"], why: "Start easy" }).success).toBe(true);
  });

  test("rejects a recommended value that is not an option", () => {
    const result = ExerciseChoice.safeParse({ recommended: "c", options: ["a", "b"], why: "Start easy" });
    expect(result.success).toBe(false);
    expect(JSON.stringify(result.error?.issues)).toContain("recommended");
  });

  test("needs a reason and at least one option", () => {
    expect(ExerciseChoice.safeParse({ recommended: "a", options: ["a"], why: "" }).success).toBe(false);
    expect(ExerciseChoice.safeParse({ recommended: "a", options: [], why: "x" }).success).toBe(false);
  });

  test("works for mixed values like bodyweight and kg", () => {
    const LoadChoice = choice(StartLoadSchema);
    expect(LoadChoice.safeParse({ recommended: "bodyweight", options: ["bodyweight", 4], why: "x", assumption: true }).success).toBe(true);
    expect(LoadChoice.safeParse({ recommended: 6, options: ["bodyweight", 4], why: "x" }).success).toBe(false);
  });
});

describe("TargetSchema", () => {
  test("accepts reps or seconds, with per side or hand", () => {
    expect(TargetSchema.safeParse({ reps: { min: 10, max: 12 }, seconds: null, per: null }).success).toBe(true);
    expect(TargetSchema.safeParse({ reps: null, seconds: 30, per: "hand" }).success).toBe(true);
  });

  test("rejects both reps and seconds, or neither", () => {
    expect(TargetSchema.safeParse({ reps: { min: 10, max: 12 }, seconds: 30, per: null }).success).toBe(false);
    expect(TargetSchema.safeParse({ reps: null, seconds: null, per: null }).success).toBe(false);
  });

  test("rejects an unknown per value", () => {
    expect(TargetSchema.safeParse({ reps: null, seconds: 30, per: "foot" }).success).toBe(false);
  });
});

describe("ProgramSchema", () => {
  const item = {
    exercise: "leg_press",
    start_load: { tier_1: 40, tier_2: 20 },
    target: { reps: { min: 10, max: 12 }, seconds: null, per: null },
  };

  test("accepts a valid program", () => {
    expect(ProgramSchema.safeParse({ id: "A", items: [item] }).success).toBe(true);
  });

  test("only A and B exist", () => {
    expect(ProgramSchema.safeParse({ id: "C", items: [item] }).success).toBe(false);
  });

  test("a negative starting load is rejected", () => {
    const bad = { ...item, start_load: { tier_1: -5, tier_2: 20 } };
    expect(ProgramSchema.safeParse({ id: "A", items: [bad] }).success).toBe(false);
  });

  test("bodyweight is its own value, null is not allowed", () => {
    expect(ProgramSchema.safeParse({ id: "A", items: [{ ...item, start_load: { tier_1: "bodyweight" } }] }).success).toBe(true);
    expect(ProgramSchema.safeParse({ id: "A", items: [{ ...item, start_load: { tier_1: null } }] }).success).toBe(false);
  });

  test("loads are keyed by tier, never by person", () => {
    expect(ProgramSchema.safeParse({ id: "A", items: [{ ...item, start_load: { dito: 40 } }] }).success).toBe(false);
  });

  test("a third tier needs no schema change", () => {
    const three = { ...item, start_load: { tier_1: 40, tier_2: 20, tier_3: 60 } };
    expect(ProgramSchema.safeParse({ id: "A", items: [three] }).success).toBe(true);
  });

  test("a slot can be a choice of exercises", () => {
    const slot = { ...item, exercise: { recommended: "glute_bridge", options: ["glute_bridge", "hip_thrust"], why: "x" } };
    expect(ProgramSchema.safeParse({ id: "A", items: [slot] }).success).toBe(true);
  });
});

describe("SessionOrderSchema", () => {
  const order = {
    warmup_minutes: 5,
    warmup: { recommended: "bike_warmup", options: ["bike_warmup", "flat_walk"], why: "Any of these" },
    core: { exercise_ids: ["curl_up"], rounds: 3, hold_seconds: 10 },
    cardio: { exercise_id: "zone2_cardio", minutes: { min: 10, max: 15 } },
    cooldown: { exercise_ids: ["calf_stretch"] },
  };

  test("accepts a warm-up choice", () => {
    expect(SessionOrderSchema.safeParse(order).success).toBe(true);
  });

  test("rejects a warm-up whose recommendation is not an option", () => {
    expect(SessionOrderSchema.safeParse({ ...order, warmup: { ...order.warmup, recommended: "rowing_warmup" } }).success).toBe(false);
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
    replaces: ["leg_press"],
    pattern: "squat",
    why: "Legs without a machine",
    muscles: ["quads"],
    machine_id: null,
    back_friendly: true,
    knee_friendly: true,
    cues: ["Back flat against the wall"],
    start_load: { tier_1: "bodyweight" as const },
  };

  test("accepts a back-friendly replacement", () => {
    expect(ReplacementSchema.safeParse(replacement).success).toBe(true);
  });

  test("a replacement that is not back-friendly must be left out on a sore back day", () => {
    expect(ReplacementSchema.safeParse({ ...replacement, back_friendly: false }).success).toBe(false);
    expect(ReplacementSchema.safeParse({ ...replacement, back_friendly: false, loads_back: true }).success).toBe(true);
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
