/**
 * The ONLY exercises the app may contain. Mirrors docs/CONTENT.md (Sessions A/B, McGill Big 3,
 * warm-up, cardio). Adding to this list is a content decision, not a code change: update
 * docs/CONTENT.md first and get it reviewed (back-friendly rule).
 */
export const ALLOWED_EXERCISE_IDS = [
  // Session A
  'leg_press',
  'chest_press',
  'lat_pulldown',
  'glute_bridge',
  'hip_thrust',
  'farmer_carry',
  // Session B
  'goblet_squat',
  'shoulder_press',
  'cable_row',
  'leg_curl',
  'suitcase_carry',
  // McGill Big 3
  'curl_up',
  'side_plank_knees',
  'bird_dog',
  // Warm-up and cardio
  'easy_bike',
  'zone2_bike',
  'incline_walk',
] as const;

export type ExerciseId = (typeof ALLOWED_EXERCISE_IDS)[number];

/** "Not allowed in the first 4 weeks" in docs/CONTENT.md, as lowercase fragments to match against ids and names. */
export const BANNED_MOVEMENTS = [
  'sit-up',
  'sit_up',
  'situp',
  'crunch',
  'russian',
  'deadlift',
  'rdl',
  'back squat',
  'back_squat',
  'good morning',
  'good_morning',
  'back extension',
  'back_extension',
] as const;
