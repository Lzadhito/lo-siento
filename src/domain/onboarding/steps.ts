/**
 * Onboarding (change onboarding-flow): one question per screen, in a fixed order.
 * Pure: no storage, no clock. Validation rules stay in the profile schema; this only says which fields a step owns.
 */

type Step = { id: string; fields: readonly string[]; skippable?: boolean };

const STEP_LIST = [
  { id: "welcome", fields: [] },
  { id: "name", fields: ["display_name"] },
  { id: "sex", fields: ["sex"] },
  { id: "birth_year", fields: ["birth_year"] },
  { id: "body", fields: ["height_cm", "weight_kg"] },
  { id: "check", fields: [] },
  { id: "week", fields: ["sessions_per_week"] },
  { id: "level", fields: ["level"] },
  { id: "reminders", fields: [], skippable: true },
  { id: "treat", fields: [], skippable: true },
  { id: "done", fields: [] },
] as const satisfies readonly Step[];

export type StepId = (typeof STEP_LIST)[number]["id"];
export const STEPS: readonly (Step & { id: StepId })[] = STEP_LIST;

const ids = STEPS.map((s) => s.id) as StepId[];
const indexOf = (id: StepId) => ids.indexOf(id);

export const isStepId = (v: unknown): v is StepId => ids.includes(v as StepId);

export function nextStep(id: StepId): StepId {
  return ids[Math.min(indexOf(id) + 1, ids.length - 1)]!;
}

export function prevStep(id: StepId): StepId {
  return ids[Math.max(indexOf(id) - 1, 0)]!;
}

/** Questions are the steps between Welcome and Done. Done shows as full. */
export function progressOf(id: StepId): { at: number; of: number } {
  const of = ids.length - 2;
  return { at: Math.min(indexOf(id), of), of };
}

/** What the person answered so far. Every field is optional until Done. */
export type Answers = {
  display_name?: string;
  sex?: "M" | "F";
  pregnant?: boolean;
  birth_year?: number;
  height_cm?: number;
  weight_kg?: number;
  old_back?: boolean;
  old_knee?: boolean;
  /** 0 = Monday ... 6 = Sunday. */
  days?: number[];
  level?: "starting" | "steady" | "strong";
  /** Null or missing: reminders off or skipped. */
  remind_hour?: number | null;
  /** FB-048: the person's own reward at step 3. Empty or missing: none. */
  treat?: string;
};

export type Draft = { step: StepId; answers: Answers };

export function resumeStep(draft: Draft | null): StepId {
  return draft && isStepId(draft.step) ? draft.step : "welcome";
}

type Issue = { path: readonly PropertyKey[]; message: string };

/** The week step asks for days; its session count is just how many were tapped. */
const weekMessage = "Pick at least one day";

/** Errors from a full-profile check, cut down to the fields this step asks. First message per field wins. */
export function stepErrors(id: StepId, issues: readonly Issue[]): Record<string, string> {
  const fields = STEPS.find((s) => s.id === id)!.fields;
  const out: Record<string, string> = {};
  for (const issue of issues) {
    const field = String(issue.path[0]);
    if (!fields.includes(field)) continue;
    if (field === "sessions_per_week") out.days ??= weekMessage;
    else out[field] ??= issue.message;
  }
  return out;
}

/** Turns the answers into what Done saves: profile input, screening flags, this week's days and a reminder hour. */
export function finishAnswers(a: Answers) {
  const days = [...new Set(a.days ?? [])].filter((d) => Number.isInteger(d) && d >= 0 && d <= 6).sort((x, y) => x - y);
  return {
    profile: {
      display_name: a.display_name,
      sex: a.sex,
      birth_year: a.birth_year,
      height_cm: a.height_cm,
      weight_kg: a.weight_kg,
      sessions_per_week: days.length > 0 ? days.length : undefined,
      level: a.level,
      is_pregnant_or_breastfeeding: a.sex === "F" ? (a.pregnant ?? false) : false,
      share_with_partner: false,
    },
    screening: { back: a.old_back ?? false, knee: a.old_knee ?? false },
    days,
    reminderHour: a.remind_hour ?? null,
    treat: a.treat?.trim() ?? "",
  };
}
