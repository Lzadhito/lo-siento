import type { Target } from "./schemas";

// FB-024: ready-made focus sessions (openspec session-focus). The app owner picked fixed lists over free muscle picks (19 Dec).
// Only exercises already in docs/CONTENT.md (program exercises and approved replacements), CLAUDE.md rule 5.
// Every focus session keeps the warm-up, the McGill Big 3 core section and zone 2 cardio, like A and B.
// The Chest and Core lists are assumptions waiting for the app owner's sign-off (docs/LAUNCH.md).

export const focusIds = ["upper", "chest", "legs", "core", "functional", "barbell", "powerlifting"] as const;
export type FocusId = (typeof focusIds)[number];

export type FocusItem = { exercise: string; target: Target };
export type FocusSession = { id: FocusId; name: string; why: string; items: FocusItem[] };

const reps: Target = { reps: { min: 10, max: 12 }, seconds: null, per: null };
const farmer: Target = { reps: null, seconds: 30, per: "hand" };
const suitcase: Target = { reps: null, seconds: 20, per: "side" };

export const focusSessions: FocusSession[] = [
  {
    id: "upper",
    name: "Upper body",
    why: "Push, pull and carry for chest, back and shoulders",
    items: [
      { exercise: "chest_press", target: reps },
      { exercise: "lat_pulldown", target: reps },
      { exercise: "shoulder_press", target: reps },
      { exercise: "cable_row", target: reps },
      { exercise: "farmer_carry", target: farmer },
    ],
  },
  {
    id: "chest",
    name: "Chest",
    // Two pulls keep pushing and pulling balanced (posture, long sitting). Assumption.
    why: "Three chest presses, two pulls to keep the balance",
    items: [
      { exercise: "chest_press", target: reps },
      { exercise: "incline_pushup", target: reps },
      { exercise: "cable_chest_press", target: reps },
      { exercise: "lat_pulldown", target: reps },
      { exercise: "cable_row", target: reps },
    ],
  },
  {
    id: "legs",
    name: "Legs & glutes",
    why: "Legs and glutes, back supported",
    items: [
      { exercise: "leg_press", target: reps },
      { exercise: "goblet_squat", target: reps },
      { exercise: "glute_bridge", target: reps },
      { exercise: "leg_curl", target: reps },
      { exercise: "suitcase_carry", target: suitcase },
    ],
  },
  {
    id: "core",
    // Same Big 3 (3 rounds of 10 s holds, McGill): no extra rounds, no loaded crunches. A shorter day. Assumption.
    name: "Core",
    why: "Big 3, bridge and carries: a shorter day",
    items: [
      { exercise: "glute_bridge", target: reps },
      { exercise: "farmer_carry", target: farmer },
      { exercise: "suitcase_carry", target: suitcase },
    ],
  },
  {
    id: "functional",
    name: "Functional",
    why: "Everyday moves: sit and stand, lift, pull, carry",
    items: [
      { exercise: "goblet_squat", target: reps },
      { exercise: "glute_bridge", target: reps },
      { exercise: "cable_row", target: reps },
      { exercise: "farmer_carry", target: farmer },
      { exercise: "suitcase_carry", target: suitcase },
    ],
  },
  {
    // FB-019: back-friendly for everyone. The glute slot moves on to the hip thrust with a bar when the bridge is easy.
    id: "barbell",
    name: "Barbell",
    why: "Full body with the bar, easy on the back",
    items: [
      { exercise: "landmine_squat", target: reps },
      { exercise: "barbell_bench_press", target: reps },
      { exercise: "bar_row", target: reps },
      { exercise: "glute_bridge", target: reps },
      { exercise: "landmine_press", target: reps },
    ],
  },
  {
    // The bar row keeps a pull in without loading the back a third time. Its heavy lifts carry the back pain chip (RULES.md).
    id: "powerlifting",
    name: "Powerlifting",
    why: "Squat, bench and deadlift, plus a shoulder press and a row",
    items: [
      { exercise: "back_squat", target: reps },
      { exercise: "barbell_bench_press", target: reps },
      { exercise: "deadlift", target: reps },
      { exercise: "overhead_press", target: reps },
      { exercise: "bar_row", target: reps },
    ],
  },
];

export const findFocus = (id: string | null | undefined) => (id ? focusSessions.find((f) => f.id === id) : undefined);
export const isFocusId = (v: unknown): v is FocusId => typeof v === "string" && (focusIds as readonly string[]).includes(v);
