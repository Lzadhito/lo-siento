import type { ClassLog, FoodLog, BodyMetric, Profile, SetLog, WorkoutSession } from "../../data/types";
import { weightDays } from "../../domain/body/trend";
import { localDate } from "../../domain/week/week";
import { countedWorkouts, emptyTraining, splitClassLogs } from "../session/history";

/** What the choice shows for one set of data. */
export type Preview = {
  name: string;
  avatar: string | null;
  /** The same count as on Home. */
  workouts: number;
  lastWorkout: string | null;
  foodDays: number;
  /** Latest weigh-in, else the weight from setup. */
  weightKg: number;
  weighIns: number;
};

/** The tables a preview is made of. */
export const PREVIEW_TABLES = ["workout_sessions", "set_logs", "class_logs", "food_logs", "body_metrics"] as const;
export type PreviewRows = { workout_sessions: WorkoutSession[]; set_logs: SetLog[]; class_logs: ClassLog[]; food_logs: FoodLog[]; body_metrics: BodyMetric[] };

const live = <T extends { deleted_at: string | null }>(rows: T[]) => rows.filter((r) => r.deleted_at === null);

export function previewOf(profile: Pick<Profile, "display_name" | "avatar" | "weight_kg">, rows: PreviewRows): Preview {
  const workouts = countedWorkouts({ ...emptyTraining, sessions: live(rows.workout_sessions), sets: live(rows.set_logs), ...splitClassLogs(live(rows.class_logs)) });
  const weights = weightDays(live(rows.body_metrics));
  return {
    name: profile.display_name,
    avatar: profile.avatar ?? null,
    workouts: workouts.length,
    lastWorkout: workouts.at(-1) ?? null,
    foodDays: new Set(live(rows.food_logs).map((f) => localDate(f.eaten_at))).size,
    weightKg: weights.at(-1)?.value ?? profile.weight_kg,
    weighIns: weights.length,
  };
}
