import type { Answer, QuestionKind } from "../domain/friends/ask";
import type { LevelUp } from "../domain/friends/feed";
import type { BodyPart, Effort } from "../domain/classes/classes";

// Row shapes for every table in docs/DATA_MODEL.md. Timestamps are ISO strings.
// Personal rows carry `profile_id` (the local profile). In CP07 it maps to the Supabase user; see the cp01 design, D5.

export interface BaseRow {
  id: string;
  created_at: string;
  updated_at: string;
  deleted_at: string | null;
}

export interface Household extends BaseRow {
  name: string;
}

export interface Profile extends BaseRow {
  /**
   * Legacy CP01 label, kept only so a profile saved before cp01b still reads. New profiles don't set it.
   * Replaced by the account link in CP07.
   */
  who?: "dito" | "partner";
  /** Null until login in CP07. */
  user_id: string | null;
  household_id: string | null;
  display_name: string;
  sex: "M" | "F";
  birth_year: number;
  height_cm: number;
  weight_kg: number;
  activity_factor: number;
  sessions_per_week: number;
  /** Load column (tier_1, tier_2). Missing on profiles saved before CP02: the app asks once. */
  tier?: string;
  /** FB-003: starting, steady or strong. Sets `tier`. Missing on older profiles: read from `tier` (domain/profile/level.ts). */
  level?: string;
  is_pregnant_or_breastfeeding: boolean;
  share_with_partner: boolean;
  /** F42: friends see a short feed of finished sessions. On for new profiles, off for those from before FB-057 until turned on. Enforced in the database. */
  share_with_friends?: boolean;
  /** FB-049: classes and walks reach friends too. Null or missing: not asked yet, which the database treats as no. */
  share_classes_with_friends?: boolean | null;
  /** FB-083: friends see in the feed that I have been quiet, and can poke me. On unless turned off; only counts while `share_with_friends` is on. */
  share_quiet?: boolean;
  /** FB-053: friends can open the profile and see workouts so far and the lifting charts. Off unless turned on (enforced in the database). */
  share_progress?: boolean;
  /** FB-083: my crown and achievements for friends, kept up to date by shareTrophies. Null unless `share_progress` is on. */
  trophies?: Trophies | null;
  /** FB-053: the body weight chart too. Only counts while `share_progress` is on. */
  share_body_weight?: boolean;
  /** FB-051: id of a ready-made avatar (src/content/avatars.ts). Null or missing: the first letter of the name. */
  avatar?: string | null;
  /** FB-063: the ready-made plan this person follows (src/content/packages.ts). Null or missing: sessions A and B. */
  workout_package?: string | null;
  /** FB-104: the person's own days, as exercise ids in order. */
  custom_plan?: { days: string[][] } | null;
  /** FB-077: what the person comes here for, ids from src/content/side-quests.ts. Null or missing on profiles from before: the gym. */
  side_quests?: string[] | null;
  /** cp06: show a share button on the session-complete screen. Off unless the person turns it on. */
  share_button?: boolean;
}

interface Personal extends BaseRow {
  profile_id: string;
}

export interface WorkoutSession extends Personal {
  template: "A" | "B";
  variant: "full" | "short";
  started_at: string;
  finished_at: string | null;
  soreness: number | null;
  back_note: string | null;
  /** Asked in the pre-session check: low energy or poor sleep removes one set today (RULES.md). */
  low_energy?: boolean;
  /**
   * FB-024: the ready-made focus session picked on /today (src/content/focus-sessions.ts). Left out for the
   * recommended A or B; `template` then says which. Focus sessions don't move the A/B rotation.
   */
  focus?: string;
  /** FB-015: movement patterns the person marked as still feeling weak when they finished. Left out when none. */
  weak_muscles?: string[];
  /** FB-052: exercise ids that felt too easy, tapped after finishing. Left out when not answered. */
  too_easy?: string[];
  /** FB-052: the focus session to open Today with next time. Null once taken back. */
  next_focus?: string | null;
  /** FB-083: strength levels this workout raised. Friends see them only while progress is shared. Left out when none. */
  level_ups?: LevelUp[];
}

export interface SetLog extends Personal {
  session_id: string;
  exercise_id: string;
  pattern: string | null;
  set_no: number;
  weight_kg: number | null;
  reps: number;
  reps_in_reserve: number | null;
}

export interface ExerciseSetting extends Personal {
  exercise_id: string;
  current_weight_kg: number | null;
  calibrated: boolean;
  seat_note: string | null;
  photo_path: string | null;
}

export interface Swap extends Personal {
  session_id: string;
  from_exercise: string;
  to_exercise: string;
  reason: "not_found" | "busy" | "pain" | "bored";
  /** cp04: a swap for good (machine absent). Undo soft-deletes the row. Missing on today-only swaps. */
  permanent?: boolean;
}

export interface PainCheck extends Personal {
  session_id: string | null;
  area: string;
  score: number;
  sharp: boolean;
  swelling: boolean;
  unstable: boolean;
}

/** Shared by the household, so it has no profile_id. */
export interface GymMachine extends BaseRow {
  machine_id: string;
  status: "unknown" | "found" | "not_found_yet" | "absent";
  miss_count: number;
  photo_path: string | null;
}

export interface Doubt extends Personal {
  exercise_id: string;
  question: string;
  reply: string | null;
  replied_at: string | null;
}

export interface FoodLog extends Personal {
  eaten_at: string;
  text: string;
  items: unknown;
  kcal: number | null;
  protein_g: number | null;
  source: "saved" | "catalog" | "ai" | "manual";
  status: "ok" | "pending";
  corrected: boolean;
  /** cp08: the AI estimate's range. Missing on other entries. */
  kcal_min?: number | null;
  kcal_max?: number | null;
}

export interface MyFood extends Personal {
  name: string;
  kcal: number;
  protein_g: number;
  use_count: number;
}

export interface BodyMetric extends Personal {
  date: string;
  weight_kg: number | null;
  waist_cm: number | null;
}

export interface Checkin extends Personal {
  date: string;
  answers: unknown;
  photo_path: string | null;
}

/** FB-006: days the person means to train this week. Optional, a plan not a promise. */
export interface WeekPlan extends Personal {
  /** Monday (Asia/Jakarta) of the week, YYYY-MM-DD. */
  week: string;
  /** 0 = Monday ... 6 = Sunday. */
  days: number[];
}

/** FB-026: a class (Muay Thai, yoga, ...) logged as a day's workout. No sets, so it isn't a workout session. */
export interface ClassLog extends Personal {
  /** Jakarta day of the class, YYYY-MM-DD. */
  done_on: string;
  /** For ordering against gym sessions. Logged later the same day, so close to but not exactly when it ended. */
  done_at: string;
  /** An id from src/content/class-types.ts. */
  class_type: string;
  /** The person's own name, only for "Other". */
  custom_name: string | null;
  body_parts: BodyPart[];
  duration_min: number;
  effort: Effort;
  note: string | null;
}

export interface Reward extends Personal {
  milestone_type: string;
  milestone_value: number;
  text: string;
  shared: boolean;
  claimed_at: string | null;
}

/** FB-088: a real-life skill the person trains towards, one row per quest. Owner only. */
export interface SkillQuestRow extends Personal {
  /** An id from src/content/skill-quests.ts. */
  quest_id: string;
  started_at: string;
  tests_passed: number;
  unlocked_at: string | null;
  /** Jakarta days the person used the skill in real life, YYYY-MM-DD. */
  used_days: string[];
}

export interface Reaction extends BaseRow {
  from_user: string;
  to_user: string;
  session_id: string;
  emoji: string;
}

/** FB-049 "Moving today?": at most one question per friend per Jakarta day. The receiver sets the answer. */
export interface Poke extends BaseRow {
  from_user: string;
  to_user: string;
  /** The fixed line an older app version shows for it. */
  line_id: number;
  day: string;
  /** Missing on pokes from before FB-049. */
  kind?: QuestionKind | null;
  answer?: Answer | null;
}

export interface OutboxEntry {
  id: string;
  table: TableName;
  row_id: string;
  op: "upsert" | "delete";
  payload: unknown;
  created_at: string;
}

export interface Tables {
  households: Household;
  profiles: Profile;
  workout_sessions: WorkoutSession;
  set_logs: SetLog;
  exercise_settings: ExerciseSetting;
  swaps: Swap;
  pain_checks: PainCheck;
  gym_machines: GymMachine;
  doubts: Doubt;
  food_logs: FoodLog;
  my_foods: MyFood;
  body_metrics: BodyMetric;
  checkins: Checkin;
  rewards: Reward;
  reactions: Reaction;
  week_plans: WeekPlan;
  pokes: Poke;
  class_logs: ClassLog;
  skill_quests: SkillQuestRow;
}

export type TableName = keyof Tables;
export type Row<T extends TableName> = Tables[T];
/** What a caller provides when creating a row: everything except what the repo sets. */
export type NewRow<T extends TableName> = Omit<Row<T>, keyof BaseRow>;

/** F42 friend caches. Filled from the server's safe functions and replaced on every fetch; never sent back. */
export interface FriendEntry {
  friendship_id: string;
  user_id: string;
  display_name: string;
  /** FB-051. Missing until the server has the avatar column. */
  avatar?: string | null;
  /** pending: they asked me. requested: I asked them. */
  status: "pending" | "requested" | "active";
  since: string;
  /** FB-083: the day of their last workout, only for friends the server calls quiet. */
  quiet_since?: string | null;
}

/** FB-057: what find_people() returns, and all that anyone can see of someone they aren't friends with. */
export type Person = Pick<FriendEntry, "user_id" | "display_name" | "avatar">;

export type { FeedItem, Move } from "../domain/friends/feed";
export type { Race } from "../domain/friends/race";
export type { TrainInvite } from "../domain/friends/invite";
export type { TogetherDay } from "../domain/friends/ask";

/** FB-083: what friend_workout() returns, never saved either. `lifts` only from friends who share their progress. */
export type FriendWorkout =
  | { type: string; minutes: number }
  | { exercises: { exercise_id: string; sets: number; lifts?: { kg: number | null; reps: number }[] }[] };

/** FB-083: crown 0 to 6 and ids from domain/achievements. */
export type Trophies = { crown: number; achievements: string[] };

/** FB-053: what friend_progress() returns. Asked each time the page opens and never saved, so turning sharing off works at once. */
export type FriendProgress =
  | { display_name: string; shared: false }
  | {
      display_name: string;
      shared: true;
      workouts: number;
      /** The heaviest set per exercise and day. */
      lifts: { exercise_id: string; day: string; kg: number | null; reps: number }[];
      /** FB-083: per exercise the set that holds its level. Missing until the server knows it. */
      level_sets?: { exercise_id: string; kg: number; reps: number }[];
      /** FB-083: null until the friend's phone has sent it. */
      trophies?: Trophies | null;
      /** Null when body weight isn't shared. */
      body: { day: string; kg: number }[] | null;
    };
