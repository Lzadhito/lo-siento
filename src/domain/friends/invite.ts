/**
 * FB-083: inviting friends to train on a day. Fixed choices only. Days are Asia/Jakarta days, like the questions.
 */
import { jakartaDay, type AskKind } from "./ask";

export const PARTS = ["morning", "afternoon", "evening"] as const;
export type Part = (typeof PARTS)[number];
export type InviteAnswer = "in" | "next";
/** As my_train_invites() returns it. `mine`: I sent it. */
export type TrainInvite = { id: string; user_id: string; mine: boolean; kind: AskKind; day: string; part: Part; answer: InviteAnswer | null };

const DAY_MS = 24 * 60 * 60 * 1000;
/** The Jakarta hour a part is over. */
const ENDS: Record<Part, number> = { morning: 12, afternoon: 18, evening: 24 };
const jakartaHour = (now: Date) => (now.getUTCHours() + 7) % 24;

/** Today and the 6 days after it. */
export const inviteDays = (now: Date): string[] => Array.from({ length: 7 }, (_, i) => jakartaDay(new Date(now.getTime() + i * DAY_MS)));

export const partsLeft = (day: string, now: Date): Part[] => (day === jakartaDay(now) ? PARTS.filter((p) => jakartaHour(now) < ENDS[p]) : [...PARTS]);

/** "Today", "Tomorrow", "Saturday". Far enough ahead that a weekday is never two days. */
export function dayName(day: string, now: Date): string {
  if (day === jakartaDay(now)) return "Today";
  if (day === jakartaDay(new Date(now.getTime() + DAY_MS))) return "Tomorrow";
  return new Date(`${day}T00:00:00Z`).toLocaleDateString("en", { weekday: "long", timeZone: "UTC" });
}

const live = (all: readonly TrainInvite[], friends: ReadonlySet<string>, now: Date) => all.filter((i) => friends.has(i.user_id) && i.day >= jakartaDay(now));
const byDay = (a: TrainInvite, b: TrainInvite) => a.day.localeCompare(b.day) || PARTS.indexOf(a.part) - PARTS.indexOf(b.part);

/** Invites from friends that wait for my answer. */
export const invitesToMe = (all: readonly TrainInvite[], friends: ReadonlySet<string>, now: Date) => live(all, friends, now).filter((i) => !i.mine && !i.answer).sort(byDay);

/** What is planned: everything I sent, and what I said yes to. */
export const plans = (all: readonly TrainInvite[], friends: ReadonlySet<string>, now: Date) => live(all, friends, now).filter((i) => i.mine || i.answer === "in").sort(byDay);

export const inviteKey = (i: TrainInvite) => `invite:${i.id}:${i.answer}`;
/** Answers to my invites that Home hasn't shown on this phone. */
export const newInviteAnswers = (all: readonly TrainInvite[], friends: ReadonlySet<string>, seen: readonly string[], now: Date) => live(all, friends, now).filter((i) => i.mine && !!i.answer && !seen.includes(inviteKey(i))).sort(byDay);
