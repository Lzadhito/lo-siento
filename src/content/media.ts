// Exercise photos (F02, F03). Source: free-exercise-db (github.com/yuhonas/free-exercise-db),
// released under the Unlicense (public domain), so the files can live in this public repo.
// Each folder in public/media/exercises/<folder>/ holds 0.webp (start) and 1.webp (end),
// resized to 640 px and precached for offline use.
//
// Every exercise and replacement must have an entry. null means no photo matches the exercise
// well enough, and the app shows "Photo coming soon" instead of a wrong picture.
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
  suitcase_carry: null,
  curl_up: null,
  side_plank: "Side_Bridge",
  bird_dog: null,
  // Warm-up and cardio
  bike_warmup: "Bicycling_Stationary",
  incline_walk: "Walking_Treadmill",
  recumbent_bike: "Recumbent_Bike",
  elliptical: "Elliptical_Trainer",
  flat_walk: "Walking_Treadmill",
  arm_bike: null,
  stair_climber: "Stairmaster",
  rowing_warmup: "Rowing_Stationary",
  zone2_cardio: "Walking_Treadmill",
  // Cooldown: no photo checked yet.
  easy_walk: null,
  calf_stretch: null,
  hamstring_stretch: null,
  glute_stretch: null,
  // Replacements
  bodyweight_box_squat: "Bodyweight_Squat",
  incline_pushup: "Incline_Push-Up",
  db_floor_press: "Dumbbell_Floor_Press",
  cable_chest_press: "Standing_Cable_Chest_Press",
  single_arm_cable_pulldown: "One_Arm_Lat_Pulldown",
  band_pulldown: null,
  glute_drive_machine: null,
  seated_db_shoulder_press: "Dumbbell_Shoulder_Press",
  chest_supported_db_row: null,
  machine_row: "Leverage_Iso_Row",
  lying_leg_curl: "Lying_Leg_Curls",
  ball_leg_curl: "Ball_Leg_Curl",
  // Barbell (FB-019). No photo shows a two-hand landmine squat or a half-kneeling landmine press.
  barbell_bench_press: "Barbell_Bench_Press_-_Medium_Grip",
  bar_row: "Inverted_Row",
  landmine_squat: null,
  landmine_press: null,
  back_squat: "Barbell_Squat",
  deadlift: "Barbell_Deadlift",
  romanian_deadlift: "Romanian_Deadlift",
  overhead_press: "Standing_Military_Press",
  barbell_row: "Bent_Over_Barbell_Row",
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
};

export type ExercisePhotos = { start: string; end: string };

/** Start and end photo URLs for an exercise, or null when there is none yet. */
export function photosFor(exerciseId: string): ExercisePhotos | null {
  const folder = exerciseMedia[exerciseId];
  if (!folder) return null;
  const base = `/media/exercises/${encodeURIComponent(folder)}`;
  return { start: `${base}/0.webp`, end: `${base}/1.webp` };
}

export const mediaCredit = "Photos: free-exercise-db (public domain)";
