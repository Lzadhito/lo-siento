import type { Machine } from "./schemas";

// The machines used by the programs and warm-up options in docs/CONTENT.md. cp04 adds the replacements' machines.
// `name_id` is the name shown in the gym; no Indonesian aliases are known yet, so `aliases` is empty.
// `image` stays null until photos arrive (CP09).
export const machines: Machine[] = [
  { id: "leg_press_machine", name_id: "Leg press", aliases: [], body_group: "legs", image: null, exercise_ids: ["leg_press"] },
  { id: "chest_press_machine", name_id: "Chest press", aliases: [], body_group: "chest", image: null, exercise_ids: ["chest_press"] },
  { id: "lat_pulldown_machine", name_id: "Lat pulldown", aliases: [], body_group: "back", image: null, exercise_ids: ["lat_pulldown"] },
  { id: "shoulder_press_machine", name_id: "Shoulder press", aliases: [], body_group: "shoulders", image: null, exercise_ids: ["shoulder_press"] },
  { id: "cable_row_machine", name_id: "Seated cable row", aliases: [], body_group: "back", image: null, exercise_ids: ["cable_row"] },
  { id: "leg_curl_machine", name_id: "Seated leg curl", aliases: [], body_group: "legs", image: null, exercise_ids: ["leg_curl"] },
  // cp04 replacements (for review).
  { id: "cable_station", name_id: "Cable machine", aliases: ["Cable crossover"], body_group: "back", image: null, exercise_ids: ["cable_chest_press", "single_arm_cable_pulldown"] },
  { id: "glute_drive_machine", name_id: "Glute drive", aliases: ["Hip thrust machine"], body_group: "legs", image: null, exercise_ids: ["glute_drive_machine"] },
  { id: "row_machine", name_id: "Seated row machine", aliases: ["Chest-supported row"], body_group: "back", image: null, exercise_ids: ["machine_row"] },
  { id: "lying_leg_curl_machine", name_id: "Lying leg curl", aliases: [], body_group: "legs", image: null, exercise_ids: ["lying_leg_curl"] },
  { id: "stationary_bike", name_id: "Stationary bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["bike_warmup"] },
  { id: "treadmill", name_id: "Treadmill", aliases: [], body_group: "cardio", image: null, exercise_ids: ["incline_walk", "flat_walk"] },
  { id: "recumbent_bike", name_id: "Recumbent bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["recumbent_bike"] },
  { id: "elliptical", name_id: "Elliptical", aliases: [], body_group: "cardio", image: null, exercise_ids: ["elliptical"] },
  { id: "arm_bike", name_id: "Arm bike", aliases: [], body_group: "cardio", image: null, exercise_ids: ["arm_bike"] },
  { id: "stair_climber", name_id: "Stair climber", aliases: [], body_group: "cardio", image: null, exercise_ids: ["stair_climber"] },
  { id: "rowing_machine", name_id: "Rowing machine", aliases: [], body_group: "cardio", image: null, exercise_ids: ["rowing_warmup"] },
];
