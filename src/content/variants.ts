// FB-073: full body changes from session to session (openspec vary-full-body). Lists mirror docs/CONTENT.md "Full body
// mix"; the picks are an assumption waiting for sign-off (docs/LAUNCH.md). Only back-friendly moves, two or three per
// slot, so each comes back often enough for its weight to grow. The first of each list is the starting move.

/** For each exercise of sessions A and B: the moves for the same muscle that take turns in its place. */
export const slotVariants: Record<string, readonly string[]> = {
  // Session A
  leg_press: ["leg_press", "split_squat"],
  chest_press: ["chest_press", "db_floor_press", "cable_chest_press"],
  lat_pulldown: ["lat_pulldown", "single_arm_cable_pulldown"],
  glute_bridge: ["glute_bridge", "glute_drive_machine"],
  farmer_carry: ["farmer_carry", "pallof_press"],
  // Session B
  goblet_squat: ["goblet_squat", "db_step_up", "landmine_squat"],
  shoulder_press: ["shoulder_press", "seated_db_shoulder_press", "landmine_press"],
  cable_row: ["cable_row", "chest_supported_db_row", "machine_row"],
  leg_curl: ["leg_curl", "ball_leg_curl", "lying_leg_curl"],
  suitcase_carry: ["suitcase_carry", "dead_bug"],
};

/**
 * Muscles that A and B miss, by movement pattern. A session adds one move from each group, for the muscle that waited
 * longest: arms every time (biceps and triceps in turn), and one of the rest.
 */
export const missingMuscles: readonly Record<string, readonly string[]>[] = [
  {
    elbow_flexion: ["db_curl", "hammer_curl", "cable_curl"],
    elbow_extension: ["triceps_pushdown", "lying_triceps_extension", "overhead_triceps_extension"],
  },
  {
    side_raise: ["seated_lateral_raise", "lateral_raise"],
    calf_raise: ["standing_calf_raise", "db_calf_raise"],
    rear_fly: ["reverse_fly", "face_pull"],
    hip_abduction: ["hip_abduction_machine", "standing_leg_raise"],
    hip_adduction: ["hip_adduction_machine", "band_hip_adduction"],
    shrug: ["db_shrug"],
    toe_raise: ["tibialis_raise", "seated_toe_raise"],
  },
];
