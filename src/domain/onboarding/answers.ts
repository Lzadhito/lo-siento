/**
 * Onboarding answers (change one-page-onboarding): everything is asked on one page.
 * Pure: no storage, no clock. Validation rules stay in the profile schema.
 */
import { FLEXIBLE_SESSIONS_PER_WEEK } from "../constants";
import { recommendLevel } from "../profile/level";

/** What the person answered so far. Every field is optional until the page is sent. */
export type Answers = {
  display_name?: string;
  sex?: "M" | "F";
  pregnant?: boolean;
  birth_year?: number;
  height_cm?: number;
  weight_kg?: number;
  old_back?: boolean;
  old_knee?: boolean;
  /** FB-077: gym, sports or both, ids from src/content/side-quests.ts. At least one is needed. */
  side_quests?: string[];
  /** 0 = Monday ... 6 = Sunday. Optional: empty means no fixed days yet. */
  days?: number[];
  level?: "starting" | "steady" | "strong";
  /** Null or missing: reminders off. */
  remind_hour?: number | null;
  /** FB-051: a ready-made avatar id. Null or missing: the first letter of the nickname. */
  avatar?: string | null;
  /** FB-048: the person's own reward at step 3. Empty or missing: none. */
  treat?: string;
};

type Issue = { path: readonly PropertyKey[]; message: string };

/** Errors from a full-profile check, by question. First message per question wins. */
export function answerErrors(issues: readonly Issue[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    out[field] ??= issue.message;
  }
  // Picking a sex also picks the recommended level, so asking for both would be one question too many.
  if (out.sex) delete out.level;
  return out;
}

/** The recommended level counts as picked until the person picks another. */
export function withLevel(a: Answers): Answers {
  return a.level || !a.sex ? a : { ...a, level: recommendLevel(a.sex) };
}

/** Turns the answers into what gets saved: profile input, screening flags, this week's days and a reminder hour. */
export function finishAnswers(a: Answers) {
  const days = [...new Set(a.days ?? [])].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort((x, y) => x - y);
  return {
    profile: {
      display_name: a.display_name,
      sex: a.sex,
      birth_year: a.birth_year,
      height_cm: a.height_cm,
      weight_kg: a.weight_kg,
      sessions_per_week: days.length || FLEXIBLE_SESSIONS_PER_WEEK,
      level: a.level,
      side_quests: a.side_quests ?? [],
      is_pregnant_or_breastfeeding: a.sex === "F" ? (a.pregnant ?? false) : false,
      share_with_partner: false,
    },
    screening: { back: a.old_back ?? false, knee: a.old_knee ?? false },
    days,
    reminderHour: a.remind_hour ?? null,
    avatar: a.avatar ?? null,
    treat: a.treat?.trim() ?? "",
  };
}
