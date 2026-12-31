import type { Target } from "./schemas";

// FB-024: ready-made focus sessions (openspec session-focus). The app owner picked fixed lists over free muscle picks (19 Dec).
// Only exercises already in docs/CONTENT.md (program exercises and approved replacements), CLAUDE.md rule 5.
// Every focus session keeps the warm-up, the McGill Big 3 core section and zone 2 cardio, like A and B.
// The Chest, Core and Grip & core lists are assumptions waiting for the app owner's sign-off (docs/LAUNCH.md).

export const focusIds = ["upper", "chest", "arms", "legs", "core", "grip", "functional", "barbell", "powerlifting"] as const;
export type FocusId = (typeof focusIds)[number];

export type FocusItem = { exercise: string; target: Target; /** Fewer sets than the day's count, for the small moves. */ sets?: number };
export type FocusSession = { id: FocusId; name: string; why: string; /** The exercise whose photo is on its card. */ photo: string; items: FocusItem[] };

const reps: Target = { reps: { min: 10, max: 12 }, seconds: null, per: null };
const farmer: Target = { reps: null, seconds: 30, per: "hand" };
const suitcase: Target = { reps: null, seconds: 20, per: "side" };
const hold: Target = { reps: null, seconds: 20, per: null };

export const focusSessions: FocusSession[] = [
  {
    id: "upper",
    name: "Upper body",
    why: "Push, pull and carry for chest, back, shoulders and arms",
    photo: "lat_pulldown",
    items: [
      { exercise: "chest_press", target: reps },
      { exercise: "lat_pulldown", target: reps },
      { exercise: "shoulder_press", target: reps },
      { exercise: "cable_row", target: reps },
      { exercise: "db_curl", target: reps },
      { exercise: "triceps_pushdown", target: reps },
      { exercise: "farmer_carry", target: farmer },
    ],
  },
  {
    id: "chest",
    name: "Chest",
    // Two pulls keep pushing and pulling balanced (posture, long sitting). Assumption.
    why: "Three chest presses, two pulls to keep the balance",
    photo: "cable_chest_press",
    items: [
      { exercise: "chest_press", target: reps },
      { exercise: "incline_pushup", target: reps },
      { exercise: "cable_chest_press", target: reps },
      { exercise: "lat_pulldown", target: reps },
      { exercise: "cable_row", target: reps },
    ],
  },
  {
    // FB-068: biceps and triceps take turns, so one rests while the other works. Assumption.
    id: "arms",
    name: "Arms",
    why: "Biceps and triceps, taking turns",
    photo: "db_curl",
    items: [
      { exercise: "db_curl", target: reps },
      { exercise: "triceps_pushdown", target: reps },
      { exercise: "hammer_curl", target: reps },
      { exercise: "lying_triceps_extension", target: reps },
      { exercise: "farmer_carry", target: farmer },
    ],
  },
  {
    id: "legs",
    name: "Legs & glutes",
    why: "Legs, glutes and calves, back supported",
    photo: "goblet_squat",
    items: [
      { exercise: "leg_press", target: reps },
      { exercise: "goblet_squat", target: reps },
      { exercise: "glute_bridge", target: reps },
      { exercise: "leg_curl", target: reps },
      { exercise: "standing_calf_raise", target: reps },
      { exercise: "suitcase_carry", target: suitcase },
    ],
  },
  {
    id: "core",
    // Same Big 3 (3 rounds of 10 s holds, McGill): no extra rounds, no loaded crunches. Every move resists arching, twisting or leaning. Assumption.
    name: "Core",
    why: "Hold steady against arching, twisting and leaning",
    photo: "dead_bug",
    items: [
      { exercise: "glute_bridge", target: reps },
      { exercise: "dead_bug", target: reps },
      { exercise: "pallof_press", target: reps },
      { exercise: "plank", target: hold },
      { exercise: "suitcase_carry", target: suitcase },
    ],
  },
  {
    // FB-040: grip and core take turns, so the hands get a break between the hard holds. Assumption.
    id: "grip",
    name: "Grip & core",
    why: "Stronger hands and a steady middle, taking turns",
    photo: "dead_hang",
    items: [
      { exercise: "farmer_carry", target: farmer },
      { exercise: "dead_bug", target: reps },
      { exercise: "dead_hang", target: hold },
      { exercise: "pallof_press", target: reps },
      { exercise: "wrist_curl", target: reps },
    ],
  },
  {
    id: "functional",
    name: "Quick functional",
    why: "Everyday moves: sit and stand, lift, pull, carry",
    photo: "farmer_carry",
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
    photo: "barbell_bench_press",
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
    photo: "back_squat",
    items: [
      { exercise: "back_squat", target: reps },
      { exercise: "barbell_bench_press", target: reps },
      { exercise: "deadlift", target: reps },
      { exercise: "overhead_press", target: reps },
      { exercise: "bar_row", target: reps },
    ],
  },
];

/** FB-052: the sessions that name a body part, for "What do you want to train next?". */
export const bodyPartFocus = focusSessions.filter((f) => ["upper", "chest", "arms", "legs", "core"].includes(f.id));

export const findFocus = (id: string | null | undefined) => (id ? focusSessions.find((f) => f.id === id) : undefined);
export const isFocusId = (v: unknown): v is FocusId => typeof v === "string" && (focusIds as readonly string[]).includes(v);
