/**
 * FB-049 "Moving today?": one question per friend per day, answered with one tap. Days are Asia/Jakarta days (the
 * app's home time zone, the same one reminders use). Stored as a `pokes` row, the F42 poke it replaces.
 */
const JAKARTA_OFFSET_MS = 7 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

/** "YYYY-MM-DD" of the Jakarta day that `at` falls in. */
export function jakartaDay(at: Date | string): string {
  const t = typeof at === "string" ? Date.parse(at) : at.getTime();
  return new Date(t + JAKARTA_OFFSET_MS).toISOString().slice(0, 10);
}

export const ASK_KINDS = ["gym", "walk", "any"] as const;
export type AskKind = (typeof ASK_KINDS)[number];
/** FB-083: a poke is a question too: same limit, same answers. */
export type QuestionKind = AskKind | "poke";
export const ANSWERS = ["in", "later", "next"] as const;
export type Answer = (typeof ANSWERS)[number];

/** `kind` is missing on pokes from older app versions, which read as "anything". */
export type Ask = { id: string; from_user: string; to_user: string; day: string; kind?: QuestionKind | null; answer?: Answer | null; created_at: string; deleted_at?: string | null };

const newestFirst = (a: Ask, b: Ask) => b.created_at.localeCompare(a.created_at);
const today = (all: readonly Ask[], now: Date) => all.filter((a) => !a.deleted_at && a.day === jakartaDay(now));

/** What `me` asked `friend` today, if anything. */
export const askedToday = <T extends Ask>(all: readonly T[], me: string, friend: string, now: Date): T | undefined =>
  (today(all, now) as T[]).find((a) => a.from_user === me && a.to_user === friend);

/** Questions from friends I haven't answered. They end with the day, without a trace. */
export const toMe = (all: readonly Ask[], me: string, friends: ReadonlySet<string>, now: Date): Ask[] =>
  today(all, now).filter((a) => a.to_user === me && friends.has(a.from_user) && !a.answer).sort(newestFirst);

export const answerKey = (a: Pick<Ask, "id">) => `answer:${a.id}`;

/** Today's answers to my questions that Home hasn't shown on this phone. No answer: nothing, ever. */
export const newAnswers = (all: readonly Ask[], me: string, friends: ReadonlySet<string>, seen: readonly string[], now: Date): Ask[] =>
  today(all, now).filter((a) => a.from_user === me && friends.has(a.to_user) && !!a.answer && !seen.includes(answerKey(a))).sort(newestFirst);

/** A day on which I and this friend both had a workout that counts. The server works it out. */
export type TogetherDay = { day: string; user_id: string; display_name: string };
const togetherKey = (day: string) => `together:${day}`;

/** The Together day to celebrate: today's, else yesterday's. Once per day, however many friends. `keys`: what to mark as seen. */
export function newTogether(all: readonly TogetherDay[], seen: readonly string[], now: Date): { keys: string[]; today: boolean; names: string[] } | null {
  const days = [jakartaDay(now), jakartaDay(new Date(now.getTime() - DAY_MS))].filter((d) => all.some((t) => t.day === d) && !seen.includes(togetherKey(d)));
  const day = days[0];
  if (!day) return null;
  return { keys: days.map(togetherKey), today: day === jakartaDay(now), names: all.filter((t) => t.day === day).map((t) => t.display_name) };
}
