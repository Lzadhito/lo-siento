import Dexie, { type Table } from "dexie";
import type { FeedItem, FriendEntry, OutboxEntry, Tables, TogetherDay, TrainInvite, Race } from "./types";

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
  "pokes",
  "class_logs",
  "skill_quests",
] as const satisfies readonly (keyof Tables)[];

const base = "id, updated_at, deleted_at";
const personal = `${base}, profile_id`;

export class SideQuestDB extends Dexie {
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
  /** FB-049: questions I sent, and questions sent to me with my answers (both through the outbox). */
  pokes!: Table<Tables["pokes"], string>;
  class_logs!: Table<Tables["class_logs"], string>;
  skill_quests!: Table<Tables["skill_quests"], string>;
  /** Every write waits here until sync sends it (cp07). */
  outbox!: Table<OutboxEntry, string>;
  /** F42: my friends, requests sent to me and requests I sent. Replaced on every fetch. */
  friend_list!: Table<FriendEntry, string>;
  /** F42: friends' finished sessions (safe facts only). Replaced on every fetch, so unfriending or "stop sharing" empties it. */
  friend_feed!: Table<FeedItem, string>;
  /** FB-049: days a friend and I both trained. Replaced on every fetch, like the feed. */
  together_days!: Table<TogetherDay, [string, string]>;
  /** FB-083: invites to train, both ways, from today on. Replaced on every fetch, like the feed. */
  train_invites!: Table<TrainInvite, string>;
  races!: Table<Race, string>;
  /** Restore bookkeeping for this account on this phone: "pulled up to" per table, and whether it was ever restored. */
  sync_meta!: Table<{ key: string; value: string }, string>;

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
    // F42: friends replace the household partner. Partner caches go; friend caches and pokes come in.
    this.version(4).stores({
      partner_sessions: null,
      partner_doubts: null,
      partner_members: null,
      pokes: `${base}, from_user, to_user`,
      friend_list: "friendship_id, user_id",
      friend_feed: "session_id, user_id, finished_at",
      friend_invites: "id",
    });
    // Sign-in restores your own rows: where each table's pull got to.
    this.version(5).stores({ sync_meta: "key" });
    // FB-026: classes logged as a day's workout.
    this.version(6).stores({ class_logs: `${personal}, done_on` });
    // FB-049: Together days.
    this.version(7).stores({ together_days: "[day+user_id]" });
    // FB-057: people are found by name, so there are no invites by email any more.
    this.version(8).stores({ friend_invites: null });
    // FB-083: invites to train together.
    this.version(9).stores({ train_invites: "id" });
    // FB-083: races with a friend.
    this.version(10).stores({ races: "id" });
    // FB-088: skill quests.
    this.version(11).stores({ skill_quests: personal });
  }
}

// The app was called Lo Siento before Side Quest. Every "lo-siento" storage name (this database and the localStorage
// keys) stays as it is: renaming one would leave the data already on people's phones behind.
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
export const db = new SideQuestDB(dbNameFor(activeAccount()));
