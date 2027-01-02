import { findFocus as findFocusDay, type FocusItem } from "./focus-sessions";
import type { Target } from "./schemas";

// FB-063: ready-made plans of several sessions (openspec workout-packages, more-packages). Picked once, then Today
// recommends their sessions in turn. No package means A and B. Lists mirror docs/CONTENT.md "Packages"; the picks are
// an assumption waiting for sign-off (docs/LAUNCH.md).
// Session ids are saved in workout_sessions.focus and package ids on profiles: never rename or remove one.
// Names and the lines under them picked by the owner (31 Dec 2026). Change names in `names` only.

const names = {
  functional: "Functional",
  functional_split: "Functional split",
  gentle: "Gentle strength",
  upper_lower: "Full body split",
  push_pull: "Push & Pull",
  shoulders_back: "Aesthetics: Shoulders & Chest",
  glutes_legs: "Aesthetics: Legs & Glutes",
  calisthenics: "Calisthenics",
  calisthenics_pro: "Calisthenics",
  custom: "My plan",
} as const;

export type PackageSession = { id: string; name: string; why: string; items: FocusItem[]; /** Full body split: the muscle this session trains. */ muscle?: string };
export type WorkoutPackage = {
  id: keyof typeof names;
  name: string;
  why: string;
  /** Days a week it is made for. */
  days: string;
  /** The exercise whose photo is on the card. */
  photo: string;
  sessions: PackageSession[];
  /** For its first this many days: 12-15 reps, and no weight goes up by itself. */
  easeInDays?: number;
  /** Stretches added to the cool-down. */
  cooldown?: string[];
  /** A safety line under the session. */
  note?: string;
  /** Full body split (RULES.md "Muscle rounds"): each session's muscle, in order. The app tracks which were trained. */
  muscles?: readonly string[];
  /** Days no longer offered. Their saved ids keep their name and moves, and count as the session at `countsAs`. */
  retired?: { session: PackageSession; countsAs: string }[];
  /** The picker shows a family on one card, with a Quick and a Split button. */
  family?: "full_body" | "functional";
  way?: "quick" | "split";
  /** A harder level of that package: picked with a button on its card, not a card of its own. */
  levelOf?: keyof typeof names;
  /** No longer offered: whoever picked it follows this package instead. */
  mergedInto?: keyof typeof names;
};

const reps: Target = { reps: { min: 10, max: 12 }, seconds: null, per: null };
const farmer: Target = { reps: null, seconds: 30, per: "hand" };
const hug: Target = { reps: null, seconds: 30, per: null };
const suitcase: Target = { reps: null, seconds: 20, per: "side" };
const getUp: Target = { reps: { min: 3, max: 5 }, seconds: null, per: "side" };
// Calisthenics (FB-093): fewer reps than a machine, and a hang counted in seconds.
const upTo = (min: number, max: number): Target => ({ reps: { min, max }, seconds: null, per: null });
const hold: Target = { reps: null, seconds: 20, per: null };
const targets: Record<string, Target> = {
  farmer_carry: farmer, front_hug_carry: hug, suitcase_carry: suitcase, floor_get_up: getUp,
  pushup: upTo(5, 10), pike_pushup: upTo(5, 8), bench_dip: upTo(6, 10), negative_pullup: upTo(3, 5), dead_hang: hold,
};

/** "leg_press" for the day's own set count, "standing_calf_raise:2" for two sets. */
function session(pkg: keyof typeof names, n: number, why: string, moves: string): PackageSession {
  const items = moves.split(" ").map((move): FocusItem => {
    const [exercise, sets] = move.split(":") as [string, string?];
    return { exercise, target: targets[exercise] ?? reps, ...(sets ? { sets: Number(sets) } : {}) };
  });
  return { id: `${pkg}_${n}`, name: `${names[pkg]} ${n}`, why, items };
}

function pack(id: keyof typeof names, o: Omit<WorkoutPackage, "id" | "name" | "sessions">, ...days: [why: string, moves: string][]): WorkoutPackage {
  const sessions = days.map(([why, moves], i) => {
    const s = session(id, i + 1, why, moves);
    const muscle = o.muscles?.[i];
    return muscle ? { ...s, name: `${names[id]}: ${muscle}`, muscle } : s;
  });
  return { id, name: names[id], ...o, sessions };
}

const painSafe = {
  easeInDays: 28,
  cooldown: ["hip_flexor_stretch", "open_book_stretch"],
  note: "Mild discomfort (up to 3 out of 10) is fine if it settles by the next day. Stop and see a doctor for pain spreading down a leg or arm, numbness, weakness, chest pain, a swollen or locked joint, or pain after a fall.",
};

/** Each trains the whole body every week. The first three moves of the whole-body days are legs, a push and a pull. */
export const packages: WorkoutPackage[] = [
  // Also the pain avoider (owner, 31 Dec 2026): light first weeks, extra stretches and a safety line.
  pack(
    "functional",
    { why: "Everyday strength that goes easy on aches", days: "2-3", photo: "one_arm_db_row", family: "functional", way: "quick", ...painSafe },
    ["Lift and carry", "goblet_squat incline_pushup chest_supported_db_row box_pickup front_hug_carry seated_lateral_raise:2 db_shrug:2 single_leg_calf_raise:2"],
    ["Climb and reach", "db_step_up db_floor_press lat_pulldown ball_leg_curl suitcase_carry landmine_press:2 reverse_wrist_curl:2 single_leg_calf_raise:2"],
    ["One side at a time", "leg_press cable_chest_press one_arm_db_row glute_bridge floor_get_up leg_curl:2 reverse_fly:2 single_leg_calf_raise:2"],
  ),
  // The Split way of Functional (FB-102): upper body and legs take turns, so every muscle gets 2 days.
  pack(
    "functional_split",
    { why: "Everyday strength over four days", days: "4", photo: "one_arm_db_row", family: "functional", way: "split", muscles: ["Push", "Climb", "Pull", "Carry"], ...painSafe },
    ["Upper body, leading with a press", "db_floor_press one_arm_db_row landmine_press cable_chest_press single_arm_cable_pulldown:2 triceps_pushdown:2"],
    ["Legs, leading with a step-up", "db_step_up leg_press leg_curl floor_get_up:2 glute_bridge:2 single_leg_calf_raise"],
    ["Upper body, leading with a pull", "lat_pulldown incline_pushup cable_row reverse_fly:2 incline_db_press:2 db_curl:2"],
    ["Legs, lifting and carrying", "box_pickup goblet_squat front_hug_carry glute_bridge ball_leg_curl suitcase_carry:2 single_leg_calf_raise"],
  ),
  // Merged into Functional. Kept, not offered: its session ids are on saved workouts.
  pack(
    "gentle",
    { why: "Easy moves for a body that aches", days: "2-3", photo: "glute_bridge", mergedInto: "functional", ...painSafe },
    ["Back and neck", "leg_press chest_press chest_supported_db_row glute_bridge seated_lateral_raise db_shrug:2 reverse_wrist_curl:2 standing_calf_raise:2"],
    ["Hips and knees", "bodyweight_box_squat db_floor_press lat_pulldown leg_curl hip_abduction_machine:2 reverse_fly:2 reverse_wrist_curl:2 seated_calf_raise:2"],
  ),
  pack(
    "upper_lower",
    { why: "One muscle group each session", days: "4", photo: "leg_press", muscles: ["Chest", "Legs", "Back", "Arms"], family: "full_body", way: "split" },
    ["Upper, chest focus", "chest_press lat_pulldown smith_incline_press machine_row chest_fly_machine"],
    ["Thighs, glutes and calves", "leg_press glute_bridge leg_curl reverse_lunge leg_extension_machine:2 lying_leg_curl:2 standing_calf_raise:2 seated_calf_raise:2"],
    ["Upper, back focus", "cable_row db_floor_press assisted_pullup_machine shoulder_press reverse_fly"],
    ["Arms, and a second round for the legs", "db_curl triceps_pushdown leg_press lying_leg_curl glute_drive_machine hammer_curl:2 overhead_triceps_extension:2 standing_calf_raise:2"],
  ),
  pack(
    "push_pull",
    { why: "Push, pull and legs for serious strength", days: "4", photo: "chest_press", muscles: ["Push", "Pull", "Push", "Pull"] },
    ["Push day", "leg_press chest_press shoulder_press chest_fly_machine seated_lateral_raise:2 triceps_pushdown:2 standing_calf_raise:2"],
    ["Pull day", "lat_pulldown glute_bridge cable_row leg_curl reverse_fly:2 db_curl:2"],
    ["Push day", "goblet_squat db_floor_press seated_db_shoulder_press split_squat seated_lateral_raise:2 overhead_triceps_extension:2 seated_calf_raise:2"],
    ["Pull day", "chest_supported_db_row glute_drive_machine assisted_pullup_machine lying_leg_curl face_pull:2 hammer_curl:2"],
  ),
  pack(
    "shoulders_back",
    { why: "Wide shoulders, a big chest and strong arms", days: "3", photo: "seated_lateral_raise" },
    ["Width", "lat_pulldown shoulder_press leg_press chest_press seated_lateral_raise db_curl:2 leg_curl:2 standing_calf_raise:2"],
    ["Thickness", "cable_row goblet_squat incline_db_press glute_bridge cable_lateral_raise reverse_fly:2 cable_external_rotation:2 triceps_pushdown:2"],
    ["Width and thickness", "single_arm_cable_pulldown seated_db_shoulder_press split_squat straight_arm_pulldown db_floor_press lying_leg_curl:2 standing_calf_raise:2 hammer_curl:2"],
  ),
  pack(
    "glutes_legs",
    { why: "Round glutes, toned legs and a firm chest", days: "3", photo: "goblet_squat" },
    ["Glutes", "glute_bridge chest_press lat_pulldown goblet_squat hip_abduction_machine standing_calf_raise:2 pallof_press:2"],
    ["Thighs", "leg_press cable_row shoulder_press leg_curl cable_pull_through:2 face_pull:2 dead_bug:2"],
    ["Glutes and torso", "reverse_lunge incline_pushup single_arm_cable_pulldown glute_bridge lying_leg_curl band_side_walk:2 seated_calf_raise:2"],
  ),
  // FB-093: your own body does the lifting. Two levels, picked on one card (owner, 2 Jan 2027).
  pack(
    "calisthenics",
    { why: "Strength with your own body", days: "2-3", photo: "pushup" },
    ["Push and row", "bodyweight_box_squat incline_pushup bar_row glute_bridge seated_lateral_raise:2 ball_leg_curl:2 single_leg_calf_raise:2 dead_hang:2"],
    ["Pull-up path", "split_squat assisted_pullup_machine incline_pushup bar_row:2 glute_bridge seated_lateral_raise:2 ball_leg_curl:2 single_leg_calf_raise:2"],
    ["All of it", "reverse_lunge pushup assisted_pullup_machine bar_row:2 glute_bridge seated_lateral_raise:2 ball_leg_curl:2 single_leg_calf_raise:2"],
  ),
  pack(
    "calisthenics_pro",
    { why: "Strength with your own body", days: "2-3", photo: "pushup", levelOf: "calisthenics" },
    ["Push and row", "bodyweight_box_squat pushup bar_row glute_bridge bench_dip:2 ball_leg_curl:2 single_leg_calf_raise:2"],
    ["Pull-ups", "split_squat negative_pullup:2 pike_pushup bar_row glute_bridge pushup ball_leg_curl:2 single_leg_calf_raise:2"],
    ["All of it", "reverse_lunge pushup assisted_pullup_machine pike_pushup bar_row glute_bridge ball_leg_curl:2 single_leg_calf_raise:2"],
  ),
];

// The split had a Glutes day until 31 Dec 2026; it is now part of Legs. Arms has a new id, so an old Glutes workout never reads as Arms.
const split = packages.find((p) => p.id === "upper_lower")!;
split.sessions[3]!.id = "upper_lower_5";
split.retired = [
  {
    session: { ...session("upper_lower", 4, "Lower, glute focus", "glute_bridge reverse_lunge lying_leg_curl hip_abduction_machine seated_calf_raise"), name: `${names.upper_lower}: Glutes`, muscle: "Glutes" },
    countsAs: "upper_lower_2",
  },
];

export const CUSTOM_MAX_DAYS = 6;

/**
 * FB-104: a person's own plan. Only the names live here, so a saved workout always reads; the exercises of each day are
 * on the profile (content/custom.ts). Not in `packages`: the picker has its own card for it.
 */
export const customPackage: WorkoutPackage = {
  id: "custom",
  name: names.custom,
  why: "Your own days",
  days: `1-${CUSTOM_MAX_DAYS}`,
  photo: "chest_press",
  sessions: Array.from({ length: CUSTOM_MAX_DAYS }, (_, i) => ({ id: `custom_${i + 1}`, name: `${names.custom} ${i + 1}`, why: "Your own picks", items: [] })),
};
const known = [...packages, customPackage];

/** The default: sessions A and B. Not a package, only its card in the picker. */
export const fullBody = { id: null, name: "Full body", why: "Your whole body in every session", days: "2", photo: "leg_press", family: "full_body", way: "quick" } as const;

export const findPackage = (id: string | null | undefined): WorkoutPackage | undefined => {
  const pkg = id ? known.find((p) => p.id === id) : undefined;
  return pkg?.mergedInto ? findPackage(pkg.mergedInto) : pkg;
};

/** The package a session belongs to, and its place in it (1 for the first). */
export function packageOf(sessionId: string | null | undefined): { pkg: WorkoutPackage; at: number } | undefined {
  for (const pkg of known) {
    const i = pkg.sessions.findIndex((s) => s.id === sessionId);
    if (i >= 0) return { pkg, at: i + 1 };
    const old = pkg.retired?.find((r) => r.session.id === sessionId);
    if (old) return { pkg, at: pkg.sessions.findIndex((s) => s.id === old.countsAs) + 1 };
  }
  return undefined;
}

/** Any ready-made session by the id saved on a workout: a single day (FB-024) or one from a package. */
export const findFocus = (id: string | null | undefined): PackageSession | undefined => {
  const pkg = packageOf(id)?.pkg;
  return findFocusDay(id) ?? pkg?.sessions.find((s) => s.id === id) ?? pkg?.retired?.find((r) => r.session.id === id)?.session;
};
