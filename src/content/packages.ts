import { findFocus as findFocusDay, type FocusItem } from "./focus-sessions";
import type { Target } from "./schemas";

// FB-063: ready-made plans of several sessions (openspec workout-packages). Picked once, then Today recommends their
// sessions in turn. No package means A and B. Lists mirror docs/CONTENT.md "Packages"; the picks are an assumption
// waiting for sign-off (docs/LAUNCH.md).
// Session ids are saved in workout_sessions.focus and package ids on profiles: never rename or remove one.

export type PackageSession = { id: string; name: string; why: string; items: FocusItem[] };
export type WorkoutPackage = { id: string; name: string; why: string; /** The exercise whose photo is on the card. */ photo: string; sessions: PackageSession[] };

const reps: Target = { reps: { min: 10, max: 12 }, seconds: null, per: null };
const farmer: Target = { reps: null, seconds: 30, per: "hand" };
const suitcase: Target = { reps: null, seconds: 20, per: "side" };

/** Every session is full body: legs, hips, a push, a pull, and a carry or brace. Any number of days a week works. */
export const packages: WorkoutPackage[] = [
  {
    id: "functional",
    name: "Functional strength",
    why: "Step, lift, push, pull and carry",
    photo: "one_arm_db_row",
    sessions: [
      {
        id: "functional_1",
        name: "Functional strength 1",
        why: "Sit and stand, push, pull and carry",
        items: [
          { exercise: "goblet_squat", target: reps },
          { exercise: "glute_bridge", target: reps },
          { exercise: "incline_pushup", target: reps },
          { exercise: "cable_row", target: reps },
          { exercise: "farmer_carry", target: farmer },
        ],
      },
      {
        id: "functional_2",
        name: "Functional strength 2",
        why: "Step up, reach up and resist a twist",
        items: [
          { exercise: "db_step_up", target: reps },
          { exercise: "ball_leg_curl", target: reps },
          { exercise: "landmine_press", target: reps },
          { exercise: "lat_pulldown", target: reps },
          { exercise: "pallof_press", target: reps },
        ],
      },
      {
        id: "functional_3",
        name: "Functional strength 3",
        why: "One leg, one arm, one side at a time",
        items: [
          { exercise: "split_squat", target: reps },
          { exercise: "glute_bridge", target: reps },
          { exercise: "cable_chest_press", target: reps },
          { exercise: "one_arm_db_row", target: reps },
          { exercise: "suitcase_carry", target: suitcase },
        ],
      },
    ],
  },
];

/** The default: sessions A and B. Not a package, only its card in the picker. */
export const fullBody = { id: null, name: "Full body", why: "Machines and free weights, easy on the back", photo: "leg_press" };

export const findPackage = (id: string | null | undefined) => (id ? packages.find((p) => p.id === id) : undefined);

/** The package a session belongs to, and its place in it (1 for the first). */
export function packageOf(sessionId: string | null | undefined): { pkg: WorkoutPackage; at: number } | undefined {
  for (const pkg of packages) {
    const i = pkg.sessions.findIndex((s) => s.id === sessionId);
    if (i >= 0) return { pkg, at: i + 1 };
  }
  return undefined;
}

/** Any ready-made session by the id saved on a workout: a single day (FB-024) or one from a package. */
export const findFocus = (id: string | null | undefined): PackageSession | undefined =>
  findFocusDay(id) ?? packageOf(id)?.pkg.sessions.find((s) => s.id === id);
