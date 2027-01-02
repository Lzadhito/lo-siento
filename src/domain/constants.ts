// Every number that is an assumption (docs/RULES.md or cp02 design) lives here, so sign-off in CP10 changes one file.
// Each ASSUMPTION is a pick nobody has confirmed yet.

/** Calibration: 5+ reps in reserve on set 1 means go up. RULES.md. */
export const CALIBRATION_UP_RIR = 5;
/** Calibration lasts this many sessions per exercise. RULES.md. */
export const CALIBRATION_SESSIONS = 2;

/** Going up: every set reaches this many reps with MIN_RIR_FOR_UP left. RULES.md. */
export const TOP_REPS = 12;
export const BOTTOM_REPS = 10;
export const MIN_RIR_FOR_UP = 2;

/** ASSUMPTION: the smallest step in kg per equipment. Light dumbbells move by LIGHT_DUMBBELL_STEP_KG. */
export const STEP_KG = { machine: 2.5, dumbbell: 2, barbell: 2.5 } as const;
/** ASSUMPTION (FB-045): many gyms have 1 kg dumbbell steps below 10 kg. */
export const LIGHT_DUMBBELL_BELOW_KG = 10;
export const LIGHT_DUMBBELL_STEP_KG = 1;
/** ASSUMPTION (FB-045): an automatic step is about this share of the load (ACSM 2009: 2-10%), rounded to the smallest step. */
export const STEP_SHARE = 0.05;
/**
 * ASSUMPTION (FB-045): the bigger the step compared with the load, the more reps first: [step up to this share, reps].
 * Picked so about LANDING_REPS are left after the jump (Epley estimate, 2 reps in reserve).
 */
export const TOP_REPS_BY_STEP = [[0.15, TOP_REPS], [0.25, 15], [0.4, 20], [Infinity, 25]] as const;
/** ASSUMPTION (FB-045): reps before the first weight on a bodyweight move. */
export const BODYWEIGHT_TOP_REPS = 15;
/** After an increase this many reps is fine; under it the weight is too heavy, in calibration too. ASSUMPTION outside calibration (FB-045). */
export const LANDING_REPS = 8;
/** ASSUMPTION (FB-045): one lucky set doesn't move the weight. */
export const MIN_SETS_FOR_UP = 2;
/** ASSUMPTION (FB-045): how many sets get one more rep in the goal. */
export const GOAL_SETS = 2;
/** ASSUMPTION (FB-045): carries add seconds first, up to this much over the target, then weight. */
export const CARRY_GOAL_S = 5;
export const CARRY_TOP_EXTRA_S = 10;
/** ASSUMPTION (FB-019): the first bar after bodyweight (hip thrust), a light fixed bar. */
export const FIRST_BARBELL_KG = 10;
/** ASSUMPTION: first dumbbell load after bodyweight. CONTENT.md lists 4 kg as the alternative for the goblet squat. */
export const FIRST_DUMBBELL_KG = 4;
/** ASSUMPTION (FB-035): the heaviest weight that can be typed. A guard against typos, not a target. */
export const LOAD_MAX_KG = 500;

/** Going down. Sharp pain 20% and two weak sessions 10% come from RULES.md. */
export const DROP_AFTER_PAIN = 0.2;
export const DROP_AFTER_WEAK_SESSIONS = 0.1;
/** ASSUMPTION: RULES.md says 10-20% after > 2 weeks off; we take the lower end. */
export const DROP_AFTER_BREAK = 0.1;
export const BREAK_DAYS = 14;

/** Sets: week 1 = 2, later weeks = 3. RULES.md. */
export const SETS_FIRST_WEEK = 2;
export const SETS_LATER_WEEKS = 3;
/** A package's ease-in (Functional): a normal 10-12 rep move asks for 12-15 instead. */
export const EASE_IN_REPS = { from: 10, min: 12, max: 15 } as const;
export const MIN_SETS = 1;

/** Rest timer in seconds. RULES.md: 60-90. */
export const REST_MIN_S = 60;
export const REST_MAX_S = 90;

/** ASSUMPTION (FB-074): time to pick up the weight or get into position, and to switch sides. */
export const TIMER_READY_S = 5;
/** ASSUMPTION (FB-074): the screen stays on for a countdown up to this long; a warm-up or cardio lets it go dark. */
export const TIMER_SCREEN_ON_S = 180;

/** ASSUMPTION: soreness is 0-5 and optional (FB-037), and 4 or 5 is "heavy". */
export const SORENESS_HEAVY_MIN = 4;
/** ASSUMPTION (RULES.md, cautious choice): knee pain this high stops leg training. */
export const KNEE_STOP_SCORE = 4;
/** Knee mode ends after this many sessions without knee pain. RULES.md. */
export const KNEE_CLEAN_SESSIONS = 2;

/** App timezone for weeks (RULES.md). */
export const TIME_ZONE = "Asia/Jakarta";

/** ASSUMPTION: which tier is recommended at setup, by sex. Body weight is not used (RULES.md). */
export const RECOMMENDED_TIER = { M: "tier_1", F: "tier_2" } as const;

/** Recommended warm-up while knee mode is on: back and knees supported. CONTENT.md. */
export const KNEE_WARMUP_ID = "recumbent_bike";
/** FB-063: takes the place of a one-legged move while knee mode is on. RULES.md "Knees". */
export const KNEE_SQUAT_ID = "bodyweight_box_squat";
/** Patterns that count as "leg training" when knee mode stops legs. ASSUMPTION: calves, outer hips, inner thighs and shins rest too (cautious); hinge (glute bridge) stays, it loads the hips, not the knee. */
export const LEG_PATTERNS = ["squat", "knee_flexion", "calf_raise", "hip_abduction", "hip_adduction", "toe_raise"] as const;

// Food and body (cp03). RULES.md "Daily allowance".
/** ASSUMPTION (RULES.md): kcal taken off TDEE for a gentle deficit. */
export const DEFICIT_KCAL = 400;
/** ASSUMPTION (RULES.md): the allowance never goes below this. */
export const KCAL_FLOOR = { M: 1500, F: 1200 } as const;
/** ASSUMPTION (RULES.md): protein per kg of body weight. */
export const PROTEIN_G_PER_KG = 1.4;
/** ASSUMPTION (RULES.md): the weight in use moves when the weekly average differs by this much. */
export const RECALC_WEIGHT_CHANGE_KG = 2;
/** PRD F14: 3-5 options for the rest of today. */
export const OPTIONS_MIN = 3;
export const OPTIONS_MAX = 5;

// Gym adaptation (cp04).
/** RULES.md: not found 2 sessions in a row offers a permanent swap. */
export const PERMANENT_SWAP_MISSES = 2;

// Low-energy alarm (cp05). RULES.md.
/** ASSUMPTION (RULES.md): 3-day average of logged kcal below this share of the allowance. */
export const LOW_ENERGY_INTAKE_SHARE = 0.8;
export const LOW_ENERGY_DAYS = 3;
/** Sessions in a row with a drop in load or reps. RULES.md. */
export const LOW_ENERGY_DROP_SESSIONS = 2;

// Consistency (cp06).
/** PRD_DETAIL F22: default reward milestones, in complete weeks. */
export const DEFAULT_MILESTONE_WEEKS = [4, 8, 12] as const;
/** Weeks shown on the consistency map. */
export const MAP_WEEKS = 12;
/** A gym session longer than this was most likely left open (FB-067). */
export const WORKOUT_MAX_MINUTES = 180;
/** ASSUMPTION (RULES.md ±30-minute session): warm-up minutes and weighted exercises in the short version. */
export const SHORT_WARMUP_MINUTES = 3;
/** RULES.md "Muscle rounds": a split day with fewer moves than this left after the quick check waits. Assumed. */
export const SPLIT_DAY_MIN_MOVES = 3;
export const SHORT_LOAD_EXERCISES = 3;

// Shorter week (FB-039). RULES.md "Shorter week".
/** ASSUMPTION: a missed workout is about 12 sets (4 main lifts x 3), so extra sets on 3 days cover it. */
export const CATCH_UP_SESSIONS_PER_WORKOUT = 3;

// Class day (FB-026). RULES.md "Class day".
/** ASSUMPTION: a class today or this many days back still shapes today's suggestion (beginners recover in about 24-72 hours). */
export const CLASS_REST_DAYS = 2;
export const CLASS_MIN_MINUTES = 10;
export const CLASS_MAX_MINUTES = 240;
export const CLASS_NAME_MAX = 40;

// FB-009: fuel check (body weight). NEEDS DITO'S SAFETY SIGN-OFF before launch.
/** BMI under this turns the deficit off. 18.5 is the WHO adult cut-off. The app never shows the number or a label. */
export const FUEL_LOW_BMI = 18.5;
/** ASSUMPTION: weekly average dropping by more than this share of body weight, FUEL_FAST_DROP_WEEKS weeks in a row, turns the deficit off. */
export const FUEL_FAST_DROP_SHARE = 0.01;
export const FUEL_FAST_DROP_WEEKS = 2;

// Walks and the quest path (FB-048). RULES.md "Walks" and "Quest path". ASSUMPTIONS: coaching picks.
/** Total minutes per level: 5 easy at each end, brisk between. */
export const WALK_LEVELS = [15, 20, 25, 30] as const;
export const WALK_EASY_MINUTES = 5;
/** Easy cardio in one day that counts as a workout, at every level. */
export const WALK_COUNTS_MINUTES = 15;
/** Walks at a level, not marked Hard, that open the next. */
export const WALKS_PER_LEVEL = 3;
export const PATH_STEPS = 12;
export const PATH_STOPS = [1, 3, 6, 9, 12] as const;
/** Stops where the person's own reward sits. */
export const PATH_REWARD_STEPS = [3, 6, 12] as const;
/** FB-054: total steps where each of the six crowns is earned (docs/RULES.md "Crowns"). */
export const CROWN_STEPS = [1, 6, 12, 24, 48, 96] as const;
/** Full days without a workout before the next one is a double step. */
export const COMEBACK_DAYS = 5;
/** Days "Not now" keeps the light strength offer away. */
export const STRENGTH_OFFER_QUIET_DAYS = 28;

/** FB-058, RULES.md "No fixed days" (assumption): weekly goal when no training days are picked in onboarding. */
export const FLEXIBLE_SESSIONS_PER_WEEK = 2;
/** FB-058 (assumption): a weekday is the person's own day once it was used in this many weeks of the look-back. */
export const ROUTINE_MIN_WEEKS = 2;
export const ROUTINE_LOOKBACK_DAYS = 28;

/** ASSUMPTION (FB-075): this much stronger is one strength level. */
export const LEVEL_SHARE = 0.1;
/** ASSUMPTION (FB-075): a level is read at this many reps. */
export const LEVEL_REPS = 10;
/** ASSUMPTION (FB-075): weights shown ahead on the road. */
export const ROAD_AHEAD = 4;

/** FB-079: the Istiqamah card waits for this many workouts, so new people get to know Side Quest first. */
export const ISTIQAMAH_CARD_WORKOUTS = 3;
