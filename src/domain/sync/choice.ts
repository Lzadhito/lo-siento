// Signing in on a phone that was used without an account (openspec choose-saved-data). Pure: reads and writes live in src/data.

export type SignInPlan =
  /** The account is new (or already is this data): the phone's data moves in. */
  | "move"
  /** Nothing on this phone worth asking about: open the account. */
  | "open"
  /** Both have data: the person picks. */
  | "ask";

export function signInPlan(phone: { profileId: string; logged: boolean } | null, accountProfileId: string | null): SignInPlan {
  if (!phone) return "open";
  if (accountProfileId === null || accountProfileId === phone.profileId) return "move";
  return phone.logged ? "ask" : "open";
}

type Deletable = { deleted_at: string | null };
/** What a person logs themselves. Setup answers (profile, back and knee, week plan, treat) aren't here, so onboarding alone never asks. */
export const LOGGED_TABLES = ["set_logs", "class_logs", "food_logs", "my_foods", "body_metrics", "checkins"] as const;

export const hasLogged = (rows: Partial<Record<(typeof LOGGED_TABLES)[number], readonly Deletable[]>>): boolean =>
  LOGGED_TABLES.some((t) => (rows[t] ?? []).some((r) => r.deleted_at === null));

/**
 * The account's profile after "Use phone data": the phone's name, avatar and body details in the account's row. Who can see
 * what stays as the account had it, so this choice never shows friends more than before.
 */
export function phoneProfileInAccount<P extends { id: string }>(phone: P, account: P, now: string): P {
  const mine = Object.entries(phone).filter(([k]) => !ACCOUNT_OWNED.has(k) && !k.startsWith("share_"));
  // Left out on the phone means "none", and the account's own pick would otherwise stay.
  return { ...account, avatar: null, workout_package: null, custom_plan: null, side_quests: null, ...Object.fromEntries(mine), updated_at: now };
}
const ACCOUNT_OWNED = new Set(["id", "trophies", "user_id", "household_id", "who", "created_at", "updated_at", "deleted_at"]);
