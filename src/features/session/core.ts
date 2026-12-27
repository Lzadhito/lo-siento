import { coreBundles, findExercise, replacements, type Exercise } from "../../content";
import { allowedToday, type Avoid } from "../../domain/safety/safety";
import { machineStatus, swapFor, type Training } from "./history";

/** The slot name core swaps are saved under, in the same table as exercise swaps. */
export const CORE_SLOT = "core";

export type CoreChoice = { id: string; name: string; exercises: Exercise[] };

export type CoreLimits = { kneeMode: boolean; avoid: Avoid; /** Weighted exercises already in today's session. */ taken: readonly string[] };

/**
 * FB-064: the core bundles that fit today, the default first. Moves that today rules out, or that are already in the
 * session, drop out. A bundle without its lead move, or with only one move left, isn't offered. The default always is.
 */
export function coreChoices(t: Training, o: CoreLimits): CoreChoice[] {
  return coreBundles.flatMap((b, i) => {
    const exercises = allowedToday(b.exercise_ids.map((id) => findExercise(id)!), o.avoid).filter((e) => {
      const kneeOk = !o.kneeMode || (replacements.find((r) => r.id === e.id)?.knee_friendly ?? true);
      const hasMachine = e.machine_id === null || machineStatus(t, e.machine_id) !== "absent";
      return kneeOk && hasMachine && !o.taken.includes(e.id);
    });
    const fits = i === 0 || (exercises.length > 1 && exercises.some((e) => e.id === b.lead));
    return fits ? [{ id: b.id, name: b.name, exercises }] : [];
  });
}

/** The bundle picked for this session, or the default when there is no pick or it doesn't fit today. */
export function pickedCore(t: Training, choices: CoreChoice[], sessionId: string | undefined): CoreChoice {
  const picked = swapFor(t, CORE_SLOT, sessionId)?.to_exercise;
  return choices.find((c) => c.id === picked) ?? choices[0]!;
}
