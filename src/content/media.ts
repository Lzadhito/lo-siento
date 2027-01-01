// Exercise photos (F02, F03). Source: free-exercise-db (github.com/yuhonas/free-exercise-db),
// released under the Unlicense (public domain), so the files can live in this public repo.
// Each folder in public/media/exercises/<folder>/ holds 0.webp (start) and 1.webp (end),
// resized to 640 px and precached for offline use.
//
// When no free photo shows the exercise, we draw it: folders starting with "Drawing_" hold 0.svg and 1.svg,
// made by scripts/exercise-drawings.mjs.
//
// Every exercise and replacement must have an entry. null means there is no picture yet,
// and the app shows "Photo coming soon" instead of a wrong picture.
export const exerciseMedia: Record<string, string | null> = {
  // Session A and B
  leg_press: "Leg_Press",
  chest_press: "Leverage_Chest_Press",
  lat_pulldown: "Wide-Grip_Lat_Pulldown",
  glute_bridge: "Butt_Lift_Bridge",
  hip_thrust: "Barbell_Hip_Thrust",
  farmer_carry: "Farmers_Walk",
  goblet_squat: "Goblet_Squat",
  shoulder_press: "Leverage_Shoulder_Press",
  cable_row: "Seated_Cable_Rows",
  leg_curl: "Seated_Leg_Curl",
  suitcase_carry: "Drawing_Suitcase_Carry",
  curl_up: "Drawing_Curl_Up",
  side_plank: "Side_Bridge",
  bird_dog: "Drawing_Bird_Dog",
  // Warm-up and cardio
  bike_warmup: "Bicycling_Stationary",
  incline_walk: "Walking_Treadmill",
  recumbent_bike: "Recumbent_Bike",
  elliptical: "Elliptical_Trainer",
  flat_walk: "Walking_Treadmill",
  arm_bike: "Drawing_Arm_Bike",
  stair_climber: "Stairmaster",
  rowing_warmup: "Rowing_Stationary",
  zone2_cardio: "Recumbent_Bike",
  // Cooldown
  easy_walk: "Walking_Treadmill",
  calf_stretch: "Calf_Stretch_Hands_Against_Wall",
  hamstring_stretch: "Leg-Up_Hamstring_Stretch",
  glute_stretch: "Ankle_On_The_Knee",
  // The workout packages (openspec more-packages)
  hip_flexor_stretch: "Kneeling_Hip_Flexor",
  open_book_stretch: "Drawing_Open_Book",
  box_pickup: "Drawing_Box_Pickup",
  front_hug_carry: "Drawing_Front_Hug_Carry",
  side_lunge: "Drawing_Side_Lunge",
  floor_get_up: "Drawing_Floor_Get_Up",
  leg_extension_machine: "Leg_Extensions",
  reverse_lunge: "Dumbbell_Rear_Lunge",
  assisted_pullup_machine: "Drawing_Assisted_Pullup",
  chest_fly_machine: "Butterfly",
  incline_db_press: "Incline_Dumbbell_Press",
  cable_lateral_raise: "Drawing_Cable_Lateral_Raise",
  straight_arm_pulldown: "Straight-Arm_Pulldown",
  cable_external_rotation: "External_Rotation_with_Cable",
  cable_pull_through: "Pull_Through",
  band_side_walk: "Monster_Walk",
  // Replacements
  bodyweight_box_squat: "Bodyweight_Squat",
  incline_pushup: "Incline_Push-Up",
  // Calisthenics (FB-093). The negative is the pull-up's two photos the other way round.
  pushup: "Pushups",
  pike_pushup: "Drawing_Pike_Pushup",
  bench_dip: "Drawing_Bench_Dip",
  negative_pullup: "Negative_Pullup",
  db_floor_press: "Dumbbell_Floor_Press",
  cable_chest_press: "Standing_Cable_Chest_Press",
  single_arm_cable_pulldown: "One_Arm_Lat_Pulldown",
  band_pulldown: "Drawing_Band_Pulldown",
  glute_drive_machine: "Drawing_Glute_Drive",
  seated_db_shoulder_press: "Dumbbell_Shoulder_Press",
  chest_supported_db_row: "Dumbbell_Incline_Row",
  machine_row: "Leverage_Iso_Row",
  lying_leg_curl: "Lying_Leg_Curls",
  ball_leg_curl: "Ball_Leg_Curl",
  // Barbell (FB-019).
  barbell_bench_press: "Barbell_Bench_Press_-_Medium_Grip",
  bar_row: "Inverted_Row",
  landmine_squat: "Drawing_Landmine_Squat",
  landmine_press: "Drawing_Landmine_Press",
  back_squat: "Barbell_Squat",
  deadlift: "Barbell_Deadlift",
  romanian_deadlift: "Romanian_Deadlift",
  overhead_press: "Standing_Military_Press",
  barbell_row: "Bent_Over_Barbell_Row",
  // One leg and one arm at a time (FB-063).
  db_step_up: "Dumbbell_Step_Ups",
  split_squat: "Drawing_Split_Squat",
  one_arm_db_row: "One-Arm_Dumbbell_Row",
  // Grip and core (FB-040). The hang is one position, so Dead_Hang holds the pull-up's start photo twice.
  dead_bug: "Dead_Bug",
  dead_hang: "Dead_Hang",
  plank: "Plank",
  plate_pinch: "Plate_Pinch",
  pallof_press: "Pallof_Press",
  wrist_curl: "Seated_Dumbbell_Palms-Up_Wrist_Curl",
  reverse_wrist_curl: "Seated_Dumbbell_Palms-Down_Wrist_Curl",
  hanging_knee_raise: "Hanging_Leg_Raise",
  ab_wheel: "Ab_Roller",
  // Smith machine (FB-044). The deadlift photo is the stiff-legged version, with the same hip movement.
  smith_shoulder_press: "Smith_Machine_Overhead_Shoulder_Press",
  smith_bench_press: "Smith_Machine_Bench_Press",
  smith_incline_press: "Smith_Machine_Incline_Bench_Press",
  smith_squat: "Smith_Machine_Squat",
  smith_romanian_deadlift: "Smith_Machine_Stiff-Legged_Deadlift",
  smith_row: "Smith_Machine_Bent_Over_Row",
  // Calves (FB-062)
  standing_calf_raise: "Drawing_Standing_Calf_Raise",
  single_leg_calf_raise: "Drawing_Single_Leg_Calf_Raise",
  db_calf_raise: "Drawing_Dumbbell_Calf_Raise",
  leg_press_calf_raise: "Drawing_Leg_Press_Calf_Raise",
  seated_calf_raise: "Drawing_Seated_Calf_Raise",
  // More muscles (FB-068)
  db_curl: "Seated_Dumbbell_Curl",
  preacher_curl_machine: "Machine_Preacher_Curls",
  hammer_curl: "Hammer_Curls",
  cable_curl: "Standing_Biceps_Cable_Curl",
  barbell_curl: "Barbell_Curl",
  triceps_pushdown: "Triceps_Pushdown",
  lying_triceps_extension: "Lying_Dumbbell_Tricep_Extension",
  triceps_machine: "Machine_Triceps_Extension",
  overhead_triceps_extension: "Seated_Triceps_Press",
  close_grip_bench_press: "Close-Grip_Barbell_Bench_Press",
  seated_lateral_raise: "Seated_Side_Lateral_Raise",
  lateral_raise: "Side_Lateral_Raise",
  reverse_fly: "Reverse_Flyes",
  reverse_fly_machine: "Reverse_Machine_Flyes",
  face_pull: "Face_Pull",
  db_shrug: "Dumbbell_Shrug",
  barbell_shrug: "Barbell_Shrug",
  hip_abduction_machine: "Thigh_Abductor",
  standing_leg_raise: "Side_Leg_Raises",
  hip_adduction_machine: "Thigh_Adductor",
  band_hip_adduction: "Band_Hip_Adductions",
  tibialis_raise: "Drawing_Wall_Toe_Raise",
  seated_toe_raise: "Drawing_Seated_Toe_Raise",
};

export type ExercisePhotos = { start: string; end: string; drawn: boolean };

/** Start and end picture URLs for an exercise, or null when there is none yet. */
export function photosFor(exerciseId: string): ExercisePhotos | null {
  const folder = exerciseMedia[exerciseId];
  if (!folder) return null;
  const base = `/media/exercises/${encodeURIComponent(folder)}`;
  const drawn = folder.startsWith("Drawing_");
  const ext = drawn ? "svg" : "webp";
  return { start: `${base}/0.${ext}`, end: `${base}/1.${ext}`, drawn };
}

export const mediaCredit = "Photos: free-exercise-db (public domain)";
export const drawingCredit = "Drawing: Side Quest";
