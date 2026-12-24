import { CLASS_MAX_MINUTES, CLASS_MIN_MINUTES, CLASS_NAME_MAX, CLASS_REST_DAYS } from "../constants";
import { localDate } from "../week/week";

// FB-026: a class (Muay Thai, yoga, ...) logged as a day's workout. Rules in docs/RULES.md "Class day".

export const BODY_PARTS = ["legs", "upper", "core", "full"] as const;
export type BodyPart = (typeof BODY_PARTS)[number];
export const EFFORTS = ["easy", "solid", "hard"] as const;
export type Effort = (typeof EFFORTS)[number];

const DAY_MS = 86_400_000;
const dayNumber = (day: string) => new Date(`${day}T00:00:00Z`).getTime() / DAY_MS;

/** Jakarta days from `day` until now: 0 today, 1 yesterday, negative in the future. */
export const daysAgo = (day: string, now: Date | string): number => dayNumber(localDate(now)) - dayNumber(day);

/** Jakarta day `n` days before now, as YYYY-MM-DD. */
export const dayBefore = (now: Date | string, n: number): string => localDate(new Date(new Date(now).getTime() - n * DAY_MS));

/** An instant on the class's day, at the current time of day, to order it against gym sessions. */
export const doneAt = (day: string, now: Date | string): string => new Date(new Date(now).getTime() - daysAgo(day, now) * DAY_MS).toISOString();

/** Full body stands for everything, so it never sits next to another part. */
export function togglePart(parts: readonly BodyPart[], part: BodyPart): BodyPart[] {
  if (parts.includes(part)) return parts.filter((p) => p !== part);
  if (part === "full") return ["full"];
  return BODY_PARTS.filter((p) => p !== "full" && (p === part || parts.includes(p)));
}

export type ClassEntry = {
  class_type: string;
  custom_name: string | null;
  body_parts: BodyPart[];
  duration_min: number;
  effort: Effort;
  done_on: string;
};
export type ClassDraft = { [K in keyof ClassEntry]: ClassEntry[K] | null };
export type ClassProblem = "type" | "name" | "duration" | "effort" | "parts" | "day";

/**
 * Checks a class before saving. A class is for today or yesterday; when editing, `keepDay` (the day it already
 * has) stays allowed too, however long ago it was.
 */
export function checkClass(
  d: ClassDraft,
  now: Date | string,
  types: { ids: readonly string[]; other: string },
  keepDay: string | null = null,
): { ok: true; entry: ClassEntry } | { ok: false; problem: ClassProblem } {
  const no = (problem: ClassProblem) => ({ ok: false as const, problem });
  if (!d.class_type || !types.ids.includes(d.class_type)) return no("type");
  const name = d.class_type === types.other ? (d.custom_name ?? "").trim() : null;
  if (name !== null && (name.length === 0 || name.length > CLASS_NAME_MAX)) return no("name");
  if (d.duration_min === null || !Number.isInteger(d.duration_min) || d.duration_min < CLASS_MIN_MINUTES || d.duration_min > CLASS_MAX_MINUTES) return no("duration");
  if (!d.effort || !EFFORTS.includes(d.effort)) return no("effort");
  if (!d.body_parts || d.body_parts.length === 0) return no("parts");
  if (!d.done_on || (d.done_on !== keepDay && ![0, 1].includes(daysAgo(d.done_on, now)))) return no("day");
  return { ok: true, entry: { class_type: d.class_type, custom_name: name, body_parts: [...d.body_parts], duration_min: d.duration_min, effort: d.effort, done_on: d.done_on } };
}

/** Classes count the same as gym sessions (RULES.md "Complete week"). Times, oldest first. */
export const countedTimes = (sessions: readonly string[], classes: readonly { done_at: string }[]): string[] =>
  [...sessions, ...classes.map((c) => c.done_at)].sort();

type LoggedClass = { done_on: string; done_at: string; body_parts: readonly BodyPart[] };

export type ClassSuggestion<C> = {
  /** A focus session that rests what the class worked, or the 30-minute version. */
  pick: "upper" | "legs" | "short";
  /** What those classes worked, without core: ["full"], ["legs", "upper"], ["legs"] or ["upper"]. */
  worked: BodyPart[];
  /** The classes behind it, newest first. */
  classes: C[];
};

/**
 * What to suggest for the next gym session after a class. Only a suggestion: it never changes loads, sets or
 * the A/B rotation. Looks at classes from today back to CLASS_REST_DAYS, with no gym session finished since.
 * Core alone suggests nothing: the Big 3 is low-load work that is fine every day.
 */
export function classSuggestion<C extends LoggedClass>(classes: readonly C[], lastGymAt: string | null, now: Date | string, kneeStopLegs: boolean): ClassSuggestion<C> | null {
  const recent = classes
    .filter((c) => {
      const ago = daysAgo(c.done_on, now);
      return ago >= 0 && ago <= CLASS_REST_DAYS && (lastGymAt === null || c.done_at > lastGymAt) && c.body_parts.some((p) => p !== "core");
    })
    .sort((a, b) => b.done_at.localeCompare(a.done_at));
  const has = (p: BodyPart) => recent.some((c) => c.body_parts.includes(p));
  if (has("full")) return { pick: "short", worked: ["full"], classes: recent };
  if (has("legs") && has("upper")) return { pick: "short", worked: ["legs", "upper"], classes: recent };
  if (has("legs")) return { pick: "upper", worked: ["legs"], classes: recent };
  if (has("upper") && !kneeStopLegs) return { pick: "legs", worked: ["upper"], classes: recent };
  return null;
}
