import { KNEE_WARMUP_ID, MIN_RIR_FOR_UP, TOP_REPS } from "../constants";

export type Template = "A" | "B";

/**
 * Next session is the opposite of the last finished A or B, A when there is none. No weekdays, no debt.
 * Focus sessions (FB-024) don't move the rotation.
 */
export function nextTemplate(all: { template: Template; finished_at: string; focus?: string | null }[]): Template {
  const finished = all.filter((s) => !s.focus);
  if (finished.length === 0) return "A";
  const last = [...finished].sort((a, b) => a.finished_at.localeCompare(b.finished_at)).at(-1)!;
  return last.template === "A" ? "B" : "A";
}

/**
 * FB-063: the package session that is due: the one after the last finished one of this package, the first when there
 * is none. Anything else done in between doesn't move it, and neither do days off.
 */
export function nextInPackage(ids: readonly string[], all: { finished_at: string; focus?: string | null }[]): string {
  const last = all.filter((s) => s.focus && ids.includes(s.focus)).sort((a, b) => a.finished_at.localeCompare(b.finished_at)).at(-1);
  return ids[last ? (ids.indexOf(last.focus!) + 1) % ids.length : 0]!;
}

/**
 * Muscle rounds (RULES.md "Muscle rounds"), for the full body split and Push & Pull. Each session has a label (its muscle,
 * or Push or Pull). A round is done when every label was trained; then a new one starts. A label can come up twice in a
 * package (Push & Pull), so the round counts labels, not sessions. `next` is the session due, `nextLabel` its label,
 * and `sessionOf` the session to take when a label is tapped (the one after the last trained session).
 */
export function muscleRound(
  sessions: readonly { id: string; label: string }[],
  all: { finished_at: string; focus?: string | null }[],
): { done: string[]; last: string | null; next: string; nextLabel: string; justCompleted: boolean; labels: string[]; sessionOf: Record<string, string> } {
  const labels = [...new Set(sessions.map((s) => s.label))];
  const labelOf = new Map(sessions.map((s) => [s.id, s.label]));
  const trained = all.filter((s) => s.focus && labelOf.has(s.focus)).sort((a, b) => a.finished_at.localeCompare(b.finished_at)).map((s) => s.focus!);
  const done = new Set<string>();
  let justCompleted = false;
  for (const id of trained) {
    done.add(labelOf.get(id)!);
    justCompleted = done.size === labels.length;
    if (justCompleted) done.clear();
  }
  const lastId = trained.at(-1) ?? null;
  const lastIdx = lastId === null ? -1 : sessions.findIndex((s) => s.id === lastId);
  const lastLabel = lastId === null ? null : labelOf.get(lastId)!;
  const from = lastLabel === null ? 0 : labels.indexOf(lastLabel) + 1;
  const nextLabel = labels.map((_, i) => labels[(from + i) % labels.length]!).find((l) => !done.has(l))!;
  const after = (l: string) => sessions.map((_, i) => sessions[(lastIdx + 1 + i) % sessions.length]!).find((s) => s.label === l)!.id;
  const sessionOf = Object.fromEntries(labels.map((l) => [l, after(l)]));
  return { done: [...done], last: lastLabel, next: sessionOf[nextLabel]!, nextLabel, justCompleted, labels, sessionOf };
}

/**
 * A split day that doesn't fit today waits (RULES.md "Muscle rounds"): the next untrained day that fits after the due
 * one, otherwise a trained one that fits. Null when nothing fits.
 */
export function fittingLabel(labels: readonly string[], done: readonly string[], from: string, fits: (label: string) => boolean): string | null {
  const start = Math.max(labels.indexOf(from), 0);
  const inTurn = labels.map((_, i) => labels[(start + i) % labels.length]!);
  return inTurn.find((l) => !done.includes(l) && fits(l)) ?? inTurn.find(fits) ?? null;
}

export type WarmupOption = { id: string; knee_heavy?: true };

/**
 * Every option is a free pick at every level (FB-002); only knee mode hides the stair climber.
 * The recommendation is a label, not a selection. In knee mode it is the recumbent bike.
 */
export function warmupChoices(
  options: WarmupOption[],
  recommended: string,
  kneeMode: boolean,
): { recommended: string; options: string[] } {
  const shown = options.filter((o) => !(kneeMode && o.knee_heavy)).map((o) => o.id);
  const pick = kneeMode && shown.includes(KNEE_WARMUP_ID) ? KNEE_WARMUP_ID : recommended;
  return { recommended: shown.includes(pick) ? pick : shown[0]!, options: shown };
}

export type SetResult = { reps: number; reps_in_reserve: number | null };

/** True when every set hit the top of the range with enough reps in reserve (RULES.md "Up"). */
export function readyToStepUp(sets: SetResult[]): boolean {
  return (
    sets.length > 0 &&
    sets.every((s) => s.reps >= TOP_REPS && s.reps_in_reserve !== null && s.reps_in_reserve >= MIN_RIR_FOR_UP)
  );
}

/** The glute slot starts with the bridge; the hip thrust is offered, never forced (CONTENT.md). */
export function glutePick(lastBridgeSets: SetResult[] | null): { recommended: "glute_bridge" | "hip_thrust"; offerThrust: boolean } {
  const ready = lastBridgeSets !== null && readyToStepUp(lastBridgeSets);
  return { recommended: ready ? "hip_thrust" : "glute_bridge", offerThrust: ready };
}

/** Whole seconds of rest left. Uses the end time, so a sleeping screen can't make the timer drift. */
export function restRemaining(endsAtMs: number | null, nowMs: number): number {
  return endsAtMs === null ? 0 : Math.max(0, Math.ceil((endsAtMs - nowMs) / 1000));
}

/** RULES.md ±30-minute session (assumption): first SHORT_LOAD_EXERCISES weighted exercises that are on today. */
export function shortItems<T extends { skipped: boolean }>(items: T[], max: number): T[] {
  const out: T[] = [];
  for (const i of items) if (!i.skipped && out.length < max) out.push(i);
  return out;
}


/**
 * FB-024: the focus to start with today. When the knee check says stop legs, a Legs & glutes pick becomes
 * Upper body for today (RULES.md "Knees": continue upper body + core). A hurt hand does the opposite.
 * With both, only the bridge and the core section are left, so every pick becomes Core.
 * A pick that comes back unchanged fits today; the Today page switches the other picks off.
 */
export function focusForToday<F extends string>(
  picked: F | null,
  knee: "none" | "friendly" | "stop_legs" | string,
  handHurts = false,
  noHeavy = false,
  /** FB-063: a session from a package, which trains the whole body like A and B. */
  inPackage = false,
): F | "upper" | "legs" | "core" | "barbell" | null {
  if (handHurts && knee === "stop_legs") return "core";
  if (picked === "legs" && knee === "stop_legs") return "upper";
  // Nothing to grip with a hurt hand: the Core session keeps the core half (FB-040).
  if (handHurts && picked === "grip") return "core";
  if (handHurts && inPackage) return "legs";
  // A hurt hand skips every press, pull and carry, so an Upper body, Chest or Arms pick becomes Legs & glutes.
  if (handHurts && (picked === "upper" || picked === "chest" || picked === "arms" || picked === "barbell" || picked === "powerlifting")) return "legs";
  // Pregnant or breastfeeding, a sore back or resting legs: the back-friendly Barbell session stands in (RULES.md "Barbell").
  if (picked === "powerlifting" && (noHeavy || knee === "stop_legs")) return "barbell";
  return picked;
}
