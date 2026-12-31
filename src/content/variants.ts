// FB-073: full body changes from session to session (openspec vary-full-body). Lists mirror docs/CONTENT.md "Full body
// mix"; the picks are an assumption waiting for sign-off (docs/LAUNCH.md). Only back-friendly moves, two or three per
// slot, so each comes back often enough for its weight to grow. The first of each list is the starting move.

/** For each exercise of sessions A and B: the moves for the same muscle that take turns in its place. */
export const slotVariants: Record<string, readonly string[]> = {
  // Session A
  leg_press: ["leg_press", "split_squat"],
  chest_press: ["chest_press", "cable_chest_press"],
  chest_supported_db_row: ["chest_supported_db_row", "machine_row", "cable_row"],
  leg_curl: ["leg_curl", "ball_leg_curl", "lying_leg_curl"],
  shoulder_press: ["shoulder_press", "seated_db_shoulder_press", "landmine_press"],
  db_curl: ["db_curl", "hammer_curl", "cable_curl"],
  // Both
  standing_calf_raise: ["standing_calf_raise", "db_calf_raise"],
  // Session B
  goblet_squat: ["goblet_squat", "db_step_up", "landmine_squat"],
  lat_pulldown: ["lat_pulldown", "single_arm_cable_pulldown"],
  db_floor_press: ["db_floor_press", "incline_pushup"],
  glute_bridge: ["glute_bridge", "glute_drive_machine"],
  reverse_fly: ["reverse_fly", "face_pull"],
  triceps_pushdown: ["triceps_pushdown", "lying_triceps_extension", "overhead_triceps_extension"],
};
