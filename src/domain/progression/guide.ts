import { BREAK_DAYS, DROP_AFTER_BREAK } from "../constants";
import { dropBy, kgOf, nextLoad, workingLoad, type EquipmentKind, type Load, type LoadedSet, type NextLoadInput } from "./progression";

/** A set from last time: what was lifted, how often, and how much was left. */
export type LastSet = LoadedSet;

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
  // Only sets at today's weight say anything about today's reps: a lighter last set (FB-046) is left out.
  const at = lastSets?.length && workingLoad(lastSets) === load ? lastSets.filter((s) => s.load === load) : [];
  const reps = Array.from({ length: sets }, (_, i) => {
    const own = lastSets?.[i]?.load === load ? lastSets[i] : undefined;
    return at.length ? (own ?? at.at(-1)!).reps : bottom;
  });
  return { sets, reps };
}

export type GuideReason = "first" | "calibrating" | "up" | "heavier" | "eased" | "hold_back" | "held" | "once_more" | "hard" | "needs_answer" | "same" | "history";

export type GuideInput = Pick<NextLoadInput, "kind" | "held" | "needsAnswer" | "seconds"> & {
  /** Earlier sessions of this exercise, newest first. */
  history: LastSet[][];
  load: Load;
  calibrating: boolean;
  /** Moves without weight have no automatic load, so no advice. */
  automatic: boolean;
  soreBack: boolean;
};

/** Why today's load is what it is, compared with last time (FB-017). It reads last time with the same rule that set the load. */
export function loadGuide({ history, load, calibrating, automatic, soreBack, ...rule }: GuideInput): GuideReason {
  const last = history[0];
  if (!last?.length) return "first";
  if (!automatic) return "history";
  const then = nextLoad({ ...rule, history, held: false, calibrating: false, painStopped: false, roughDay: false });
  if (kgOf(load) < kgOf(then.from)) return "eased";
  if (kgOf(load) > kgOf(then.from)) return then.reason === "up" ? "up" : "heavier";
  if (soreBack) return "hold_back";
  if (rule.held) return "held";
  if (then.reason === "once_more" || then.reason === "hard" || then.reason === "needs_answer") return then.reason;
  return calibrating ? "calibrating" : "same";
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
