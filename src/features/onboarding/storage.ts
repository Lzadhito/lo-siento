import { isStepId, type Answers, type Draft } from "../../domain/onboarding/steps";

// Phone-only, never synced. The draft lives here until Done writes the profile (design decision 1).
const DRAFT_KEY = "lo-siento:onboarding";
const REMINDER_KEY = "lo-siento:pending-reminder";
const SAVE_DISMISSED_KEY = "lo-siento:save-progress-dismissed";

type Store = Pick<Storage, "getItem" | "setItem" | "removeItem">;
const local = (): Store | undefined => globalThis.localStorage;

function readJson(key: string, store = local()): unknown {
  try {
    const raw = store?.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

/** A corrupt or unknown draft reads as no draft, so onboarding starts at Welcome. */
export function readDraft(store = local()): Draft | null {
  const v = readJson(DRAFT_KEY, store) as Partial<Draft> | null;
  if (!v || typeof v !== "object" || !isStepId(v.step) || typeof v.answers !== "object" || v.answers === null) return null;
  return { step: v.step, answers: v.answers as Answers };
}

export function saveDraft(draft: Draft, store = local()): void {
  store?.setItem(DRAFT_KEY, JSON.stringify(draft));
}

export function clearDraft(store = local()): void {
  store?.removeItem(DRAFT_KEY);
}

/** A guest asked for reminders: kept until the first sign-in turns them on (push-notifications delta). */
export function readPendingReminder(store = local()): number | null {
  const v = readJson(REMINDER_KEY, store) as { hour?: unknown } | null;
  return v && typeof v.hour === "number" ? v.hour : null;
}

export function savePendingReminder(hour: number, store = local()): void {
  store?.setItem(REMINDER_KEY, JSON.stringify({ hour }));
}

export function clearPendingReminder(store = local()): void {
  store?.removeItem(REMINDER_KEY);
}

/** "Save your progress" closed once stays closed on this phone. */
export const saveProgressDismissed = (store = local()) => store?.getItem(SAVE_DISMISSED_KEY) === "1";
export const dismissSaveProgress = (store = local()) => store?.setItem(SAVE_DISMISSED_KEY, "1");
