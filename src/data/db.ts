import Dexie, { type Table } from "dexie";
import type { OutboxEntry, Tables } from "./types";

export const TABLE_NAMES = [
  "households",
  "profiles",
  "workout_sessions",
  "set_logs",
  "exercise_settings",
  "swaps",
  "pain_checks",
  "gym_machines",
  "doubts",
  "food_logs",
  "my_foods",
  "body_metrics",
  "checkins",
  "rewards",
  "reactions",
] as const satisfies readonly (keyof Tables)[];

const base = "id, updated_at, deleted_at";
const personal = `${base}, profile_id`;

export class LoSientoDB extends Dexie {
  households!: Table<Tables["households"], string>;
  profiles!: Table<Tables["profiles"], string>;
  workout_sessions!: Table<Tables["workout_sessions"], string>;
  set_logs!: Table<Tables["set_logs"], string>;
  exercise_settings!: Table<Tables["exercise_settings"], string>;
  swaps!: Table<Tables["swaps"], string>;
  pain_checks!: Table<Tables["pain_checks"], string>;
  gym_machines!: Table<Tables["gym_machines"], string>;
  doubts!: Table<Tables["doubts"], string>;
  food_logs!: Table<Tables["food_logs"], string>;
  my_foods!: Table<Tables["my_foods"], string>;
  body_metrics!: Table<Tables["body_metrics"], string>;
  checkins!: Table<Tables["checkins"], string>;
  rewards!: Table<Tables["rewards"], string>;
  reactions!: Table<Tables["reactions"], string>;
  /** Every write waits here to be sent in CP07. Nothing reads it yet. */
  outbox!: Table<OutboxEntry, string>;

  constructor(name = "lo-siento") {
    super(name);
    this.version(1).stores({
      households: base,
      profiles: base,
      workout_sessions: `${personal}, started_at`,
      set_logs: `${personal}, session_id, exercise_id`,
      exercise_settings: `${personal}, exercise_id`,
      swaps: `${personal}, session_id`,
      pain_checks: `${personal}, session_id`,
      gym_machines: `${base}, machine_id`,
      doubts: `${personal}, exercise_id`,
      food_logs: `${personal}, eaten_at`,
      my_foods: personal,
      body_metrics: `${personal}, date`,
      checkins: `${personal}, date`,
      rewards: personal,
      reactions: `${base}, session_id`,
      outbox: "id, created_at, table",
    });
  }
}

export const db = new LoSientoDB();
