import Dexie, { type Table } from "dexie";
import type { OutboxEntry, PartnerDoubt, PartnerMember, PartnerSession, Tables } from "./types";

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
  "week_plans",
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
  week_plans!: Table<Tables["week_plans"], string>;
  /** Every write waits here until sync sends it (cp07). */
  outbox!: Table<OutboxEntry, string>;
  /** cp07: the partner's shared sessions, fetched from the server. Emptied as soon as they stop sharing. */
  partner_sessions!: Table<PartnerSession, string>;
  /** cp07: the partner's questions ("I'm unsure") waiting for a reply. */
  partner_doubts!: Table<PartnerDoubt, string>;
  /** cp07: who else is in the household (name and sharing switch only). */
  partner_members!: Table<PartnerMember, string>;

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
    // cp07: partner caches. Never written through the outbox; replaced on every fetch.
    this.version(2).stores({
      partner_sessions: "id, user_id, finished_at",
      partner_doubts: "id, user_id",
      partner_members: "user_id",
    });
    // FB-006: optional weekly plan.
    this.version(3).stores({ week_plans: `${personal}, week` });
  }
}

/** Which account's database this phone opens. Each account gets its own (cp07); before login it's the plain one. */
export const ACTIVE_ACCOUNT_KEY = "lo-siento:account";
export const BASE_DB_NAME = "lo-siento";
export const dbNameFor = (accountId: string | null) => (accountId ? `${BASE_DB_NAME}:${accountId}` : BASE_DB_NAME);

function activeAccount(): string | null {
  try {
    return globalThis.localStorage?.getItem(ACTIVE_ACCOUNT_KEY) ?? null;
  } catch {
    return null;
  }
}

/** Opened once at start. Switching accounts reloads the app, so the whole app reads one database. */
export const db = new LoSientoDB(dbNameFor(activeAccount()));
