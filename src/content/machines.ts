import type { Machine } from "./schemas";

// The machines used by the programs and warm-up options in docs/CONTENT.md. cp04 adds the replacements' machines.
// `name_id` is the name shown in the gym; no Indonesian aliases are known yet, so `aliases` is empty.
// `image` stays null until photos arrive (CP09).
export const machines: Machine[] = [
  { id: "leg_press_machine", name_id: "Leg press", aliases: [], body_group: "legs", image: null, exercise_ids: ["leg_press", "leg_press_calf_raise"] },
  { id: "chest_press_machine", name_id: "Chest press", aliases: [], body_group: "chest", image: null, exercise_ids: ["chest_press"] },
  { id: "lat_pulldown_machine", name_id: "Lat pulldown", aliases: [], body_group: "back", image: null, exercise_ids: ["lat_pulldown"] },
  { id: "shoulder_press_machine", name_id: "Shoulder press", aliases: [], body_group: "shoulders", image: null, exercise_ids: ["shoulder_press"] },
  { id: "cable_row_machine", name_id: "Seated cable row", aliases: [], body_group: "back", image: null, exercise_ids: ["cable_row"] },
  { id: "leg_curl_machine", name_id: "Seated leg curl", aliases: [], body_group: "legs", image: null, exercise_ids: ["leg_curl"] },
  // cp04 replacements (for review).
  { id: "cable_station", name_id: "Cable machine", aliases: ["Cable crossover"], body_group: "back", image: null, exercise_ids: ["cable_chest_press", "single_arm_cable_pulldown", "pallof_press", "triceps_pushdown", "cable_curl", "face_pull", "cable_lateral_raise", "straight_arm_pulldown", "cable_external_rotation", "cable_pull_through"] },
  { id: "glute_drive_machine", name_id: "Glute drive", aliases: ["Hip thrust machine"], body_group: "legs", image: null, exercise_ids: ["glute_drive_machine"] },
  { id: "row_machine", name_id: "Seated row machine", aliases: ["Chest-supported row"], body_group: "back", image: null, exercise_ids: ["machine_row"] },
  { id: "lying_leg_curl_machine", name_id: "Lying leg curl", aliases: [], body_group: "legs", image: null, exercise_ids: ["lying_leg_curl"] },
  // FB-019 barbell stations. Deadlifts and rows from the floor only need a bar, so they have none.
  { id: "bench_rack", name_id: "Bench press rack", aliases: ["Bench press"], body_group: "chest", image: null, exercise_ids: ["barbell_bench_press", "close_grip_bench_press"] },
  { id: "squat_rack", name_id: "Squat rack", aliases: ["Power rack"], body_group: "legs", image: null, exercise_ids: ["back_squat", "overhead_press", "bar_row", "barbell_shrug"] },
  { id: "landmine", name_id: "Landmine", aliases: ["T-bar"], body_group: "legs", image: null, exercise_ids: ["landmine_squat", "landmine_press"] },
  { id: "pullup_bar", name_id: "Pull-up bar", aliases: ["Chin-up bar"], body_group: "back", image: null, exercise_ids: ["dead_hang", "hanging_knee_raise", "negative_pullup"] },
  // FB-044
  { id: "smith_machine", name_id: "Smith machine", aliases: ["Barbell machine", "Bar on rails"], body_group: "shoulders", image: null, exercise_ids: ["smith_shoulder_press", "smith_bench_press", "smith_incline_press", "smith_squat", "smith_romanian_deadlift", "smith_row"] },
  // FB-062
  { id: "seated_calf_machine", name_id: "Seated calf raise", aliases: ["Calf machine"], body_group: "legs", image: null, exercise_ids: ["seated_calf_raise"] },
  // FB-068
  { id: "biceps_machine", name_id: "Biceps curl machine", aliases: ["Preacher curl"], body_group: "arms", image: null, exercise_ids: ["preacher_curl_machine"] },
  { id: "triceps_machine", name_id: "Triceps extension machine", aliases: ["Triceps press"], body_group: "arms", image: null, exercise_ids: ["triceps_machine"] },
  { id: "reverse_fly_machine", name_id: "Reverse fly", aliases: ["Rear delt", "Pec deck"], body_group: "shoulders", image: null, exercise_ids: ["reverse_fly_machine"] },
  { id: "hip_abduction_machine", name_id: "Hip abduction", aliases: ["Abductor", "Outer thigh"], body_group: "legs", image: null, exercise_ids: ["hip_abduction_machine"] },
  { id: "hip_adduction_machine", name_id: "Hip adduction", aliases: ["Adductor", "Inner thigh"], body_group: "legs", image: null, exercise_ids: ["hip_adduction_machine"] },
  // The workout packages (openspec more-packages).
  { id: "leg_extension_machine", name_id: "Leg extension", aliases: [], body_group: "legs", image: null, exercise_ids: ["leg_extension_machine"] },
  { id: "chest_fly_machine", name_id: "Chest fly", aliases: ["Pec deck", "Butterfly"], body_group: "chest", image: null, exercise_ids: ["chest_fly_machine"] },
  { id: "assisted_pullup_machine", name_id: "Assisted pull-up", aliases: ["Gravitron"], body_group: "back", image: null, exercise_ids: ["assisted_pullup_machine"] },
  { id: "stationary_bike", name_id: "Stationary bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["bike_warmup"] },
  { id: "treadmill", name_id: "Treadmill", aliases: [], body_group: "cardio", image: null, exercise_ids: ["incline_walk", "flat_walk"] },
  { id: "recumbent_bike", name_id: "Recumbent bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["recumbent_bike"] },
  { id: "elliptical", name_id: "Elliptical", aliases: [], body_group: "cardio", image: null, exercise_ids: ["elliptical"] },
  { id: "arm_bike", name_id: "Arm bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["arm_bike"] },
  { id: "stair_climber", name_id: "Stair climber", aliases: [], body_group: "cardio", image: null, exercise_ids: ["stair_climber"] },
  { id: "rowing_machine", name_id: "Rowing machine", aliases: [], body_group: "cardio", image: null, exercise_ids: ["rowing_warmup"] },
];
