import { BREAK_DAYS, DROP_AFTER_BREAK } from "../constants";
import { readyToStepUp, type SetResult } from "../session/session";
import { dropBy, type EquipmentKind, type Load } from "./progression";

/** A set from last time: what was lifted, how often, and how much was left. */
export type LastSet = SetResult & { load: Load };

export type PrefillInput = {
  lastSets: LastSet[] | null;
  /** Today's load. */
  load: Load;
  /** Bottom of the rep range, or the seconds of a carry. */
  bottom: number;
  plannedSets: number;
  /** Low energy or heavy soreness took a set off today. */
  reduced: boolean;
  /** A set that was only there because the muscle was weak last time, so it doesn't count as the person's own. */
  bonusLast?: number;
};

/** Where each set starts (FB-016). Nothing is logged until the person confirms it. */
export function prefill({ lastSets, load, bottom, plannedSets, reduced, bonusLast = 0 }: PrefillInput): { sets: number; reps: number[] } {
  const sets = reduced || !lastSets ? plannedSets : Math.max(plannedSets, lastSets.length - bonusLast);
  const same = !!lastSets?.length && lastSets.at(-1)!.load === load;
  const reps = Array.from({ length: sets }, (_, i) => (same ? (lastSets![i] ?? lastSets!.at(-1)!).reps : bottom));
  return { sets, reps };
}

export type GuideReason = "first" | "calibrating" | "up" | "heavier" | "eased" | "hold_back" | "no_rir" | "same" | "history";

export type GuideInput = {
  lastSets: LastSet[] | null;
  load: Load;
  calibrating: boolean;
  /** Carries and the bodyweight bridge have no automatic load, so no advice. */
  automatic: boolean;
  soreBack: boolean;
};

/** Why today's load is what it is, compared with last time (FB-017). */
export function loadGuide({ lastSets, load, calibrating, automatic, soreBack }: GuideInput): GuideReason {
  if (!lastSets?.length) return "first";
  if (!automatic) return "history";
  const before = lastSets.at(-1)!.load;
  const kg = (l: Load) => (l === "bodyweight" ? 0 : l);
  if (kg(load) < kg(before)) return "eased";
  if (kg(load) > kg(before)) return readyToStepUp(lastSets) ? "up" : "heavier";
  if (soreBack) return "hold_back";
  if (calibrating) return "calibrating";
  return lastSets.some((s) => s.reps_in_reserve === null) ? "no_rir" : "same";
}

const DAY_MS = 86_400_000;

/**
 * RULES.md "skipped > 2 weeks", applied in the first session back. A load saved within the break window
 * (already eased, or set by the person) is left alone, so it is only eased once.
 */
export function easedAfterBreak(
  load: Load,
  kind: EquipmentKind,
  o: { daysSinceLastSession: number | null; savedAt: string; now: string },
): Load {
  if (o.daysSinceLastSession === null || o.daysSinceLastSession <= BREAK_DAYS) return load;
  if (new Date(o.now).getTime() - new Date(o.savedAt).getTime() <= BREAK_DAYS * DAY_MS) return load;
  return dropBy(load, DROP_AFTER_BREAK, kind);
}
