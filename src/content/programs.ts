import type { Program, SessionOrder } from "./schemas";

const reps = { min: 10, max: 12 };

// Source: docs/CONTENT.md ("Session A", "Session B", "Session order").
// Sets are not here: they come from the progression rules (docs/RULES.md), built in CP02.
export const programs: Program[] = [
  {
    id: "A",
    items: [
      { exercise_id: "leg_press", start_kg: { dito: 40, partner: 20 }, reps, seconds: null, note: null },
      { exercise_id: "chest_press", start_kg: { dito: 20, partner: 10 }, reps, seconds: null, note: null },
      { exercise_id: "lat_pulldown", start_kg: { dito: 30, partner: 15 }, reps, seconds: null, note: null },
      { exercise_id: "glute_bridge", start_kg: { dito: null, partner: null }, reps, seconds: null, note: "No load" },
      { exercise_id: "farmer_carry", start_kg: { dito: 10, partner: 6 }, reps: null, seconds: 30, note: "3 x 30 sec, weight per hand" },
    ],
  },
  {
    id: "B",
    items: [
      { exercise_id: "goblet_squat", start_kg: { dito: 8, partner: 4 }, reps, seconds: null, note: "Wife: 4 kg or no weight" },
      { exercise_id: "shoulder_press", start_kg: { dito: 10, partner: 5 }, reps, seconds: null, note: null },
      { exercise_id: "cable_row", start_kg: { dito: 25, partner: 15 }, reps, seconds: null, note: null },
      { exercise_id: "leg_curl", start_kg: { dito: 15, partner: 10 }, reps, seconds: null, note: null },
      { exercise_id: "suitcase_carry", start_kg: { dito: 8, partner: 5 }, reps: null, seconds: 20, note: "3 x 20 sec per side" },
    ],
  },
];

export const sessionOrder: SessionOrder = {
  warmup_minutes: 5,
  warmup_exercise_id: "bike_warmup",
  core: { exercise_ids: ["curl_up", "side_plank", "bird_dog"], rounds: 3, hold_seconds: 10 },
  cardio: { exercise_id: "zone2_cardio", minutes: { min: 10, max: 15 } },
};
