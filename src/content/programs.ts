import type { Program, SessionOrder, Target } from "./schemas";

const reps: Target = { reps: { min: 10, max: 12 }, seconds: null, per: null };

// Source: docs/CONTENT.md ("Session A", "Session B", "Session order").
// tier_1 is the heavier starting column, tier_2 the lighter one. Tiers are load columns, not people.
// Sets are not here: they come from the progression rules (docs/RULES.md), built in CP02.
export const programs: Program[] = [
  {
    id: "A",
    items: [
      { exercise: "leg_press", start_load: { tier_1: 40, tier_2: 20 }, target: reps },
      { exercise: "chest_press", start_load: { tier_1: 20, tier_2: 10 }, target: reps },
      { exercise: "chest_supported_db_row", start_load: { tier_1: 8, tier_2: 4 }, target: reps },
      { exercise: "leg_curl", start_load: { tier_1: 15, tier_2: 10 }, target: reps },
      { exercise: "shoulder_press", start_load: { tier_1: 10, tier_2: 5 }, target: reps },
      { exercise: "standing_calf_raise", start_load: { tier_1: "bodyweight", tier_2: "bodyweight" }, target: reps, sets: 2 },
      { exercise: "db_curl", start_load: { tier_1: 6, tier_2: 3 }, target: reps, sets: 2 },
    ],
  },
  {
    id: "B",
    items: [
      {
        exercise: "goblet_squat",
        start_load: {
          tier_1: 8,
          tier_2: {
            recommended: "bodyweight",
            options: ["bodyweight", 4],
            why: "Learn the movement first, then hold a light dumbbell.",
            assumption: true,
          },
        },
        target: reps,
      },
      { exercise: "lat_pulldown", start_load: { tier_1: 30, tier_2: 15 }, target: reps },
      { exercise: "db_floor_press", start_load: { tier_1: 8, tier_2: 4 }, target: reps },
      {
        exercise: {
          recommended: "glute_bridge",
          options: ["glute_bridge", "hip_thrust"],
          why: "Start with the bridge on the floor. The hip thrust is the next step.",
        },
        start_load: { tier_1: "bodyweight", tier_2: "bodyweight" },
        target: reps,
      },
      { exercise: "reverse_fly", start_load: { tier_1: 4, tier_2: 2 }, target: reps },
      { exercise: "standing_calf_raise", start_load: { tier_1: "bodyweight", tier_2: "bodyweight" }, target: reps, sets: 2 },
      { exercise: "triceps_pushdown", start_load: { tier_1: 10, tier_2: 5 }, target: reps, sets: 2 },
    ],
  },
];

export const sessionOrder: SessionOrder = {
  warmup_minutes: 5,
  // A free pick (FB-002). Options that strain a part that hurts today are hidden by their flags in exercises.ts.
  warmup: {
    recommended: "bike_warmup",
    options: [
      "bike_warmup",
      "incline_walk",
      "recumbent_bike",
      "elliptical",
      "flat_walk",
      "arm_bike",
      "stair_climber",
      "rowing_warmup",
    ],
    why: "Any of these, 5 min, easy pace. Pick whatever is free.",
  },
  core: { exercise_ids: ["curl_up", "side_plank", "bird_dog"], rounds: 3, hold_seconds: 10 },
  cardio: { exercise_id: "zone2_cardio", minutes: { min: 10, max: 15 } },
  cooldown: { exercise_ids: ["calf_stretch", "hamstring_stretch", "glute_stretch"] },
};
