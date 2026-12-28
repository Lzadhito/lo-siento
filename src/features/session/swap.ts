import { create, softDelete, update } from "../../data/repo";
import type { GymMachine, Profile, Swap } from "../../data/types";
import { allExercises, findExercise, machines, patternFocus, programSwaps, replacements, type Exercise } from "../../content";
import { isLegExercise, isRuledOut, type Avoid } from "../../domain/safety/safety";
import {
  afterFound,
  afterMiss,
  afterPermanent,
  afterUndo,
  swapOffers,
  type Candidate,
  type MachineState,
  type SwapReason,
} from "../../domain/replacement/replacement";
import { machineRow, machineStatus, type Training } from "./history";

/** Everything that can stand in for a program slot: other program exercises, then replacements. */
export function candidatesFor(slot: string): Candidate[] {
  const fromProgram = (programSwaps[slot] ?? []).map((id) => {
    const e = findExercise(id)!;
    return { id, machine_id: e.machine_id, knee_friendly: !isLegExercise(e.pattern) };
  });
  const fromReplacements = replacements
    .filter((r) => r.replaces.includes(slot))
    .map((r) => ({ id: r.id, machine_id: r.machine_id, knee_friendly: r.knee_friendly }));
  return [...fromProgram, ...fromReplacements];
}

/** What today allows in a swap, besides the machines at the gym. */
export type SwapLimits = {
  kneeMode: boolean;
  /** The knee check rests the legs today. */
  restLegs?: boolean;
  avoid?: Avoid;
  /** Exercises already in today's session. */
  taken?: readonly string[];
};

/** Stays behind its own "ready for it" offer after the bridge (docs/CONTENT.md), so a swap never suggests it. */
const NEVER_OFFERED = new Set(["hip_thrust"]);

/** Every weighted exercise of a muscle group (movement pattern): program exercises first, then replacements. */
const candidatesIn = (pattern: string): Candidate[] =>
  allExercises
    .filter((e) => e.kind === "load" && e.pattern === pattern && !NEVER_OFFERED.has(e.id))
    .map((e) => ({
      id: e.id,
      machine_id: e.machine_id,
      knee_friendly: replacements.find((r) => r.id === e.id)?.knee_friendly ?? !isLegExercise(e.pattern),
    }));

/** Swap offers from one muscle group: all it has that fits today (FB-036). A move that isn't back-safe is offered too, with a chip (FB-019). */
export function offersFor(t: Training, pattern: string, current: Exercise, o: SwapLimits): Exercise[] {
  if (o.restLegs && isLegExercise(pattern)) return [];
  const avoid = o.avoid ?? { hand: "none", back: false };
  // Never offer what today's quick check rules out.
  const fits = candidatesIn(pattern).filter((c) => !isRuledOut(findExercise(c.id)!, avoid));
  return swapOffers(fits, (m) => machineStatus(t, m), {
    kneeMode: o.kneeMode,
    exclude: [current.id, ...(o.taken ?? [])],
  }).map((c) => findExercise(c.id)!);
}

/** Muscle groups to pick from: the current exercise's own, and every other one with something to offer today. */
export const swapGroups = (t: Training, current: Exercise, o: SwapLimits): { pattern: string; name: string }[] =>
  Object.entries(patternFocus)
    .filter(([pattern]) => pattern === current.pattern || offersFor(t, pattern, current, o).length > 0)
    .map(([pattern, name]) => ({ pattern, name }));

/** "I see a different machine": same body group, an exercise with the same pattern, not absent, not this one. */
export function otherMachines(t: Training, slot: string, currentMachineId: string | null) {
  const current = machines.find((m) => m.id === currentMachineId);
  const pattern = findExercise(slot)?.pattern;
  // A slot can hold a replacement itself (FB-073): then the program exercises it stands in for count too.
  const roots = replacements.find((r) => r.id === slot)?.replaces ?? [slot];
  const allowed = new Set([slot, ...roots.flatMap((r) => [r, ...candidatesFor(r).map((c) => c.id)])]);
  return machines
    .filter((m) => m.id !== currentMachineId && (!current || m.body_group === current.body_group))
    .filter((m) => machineStatus(t, m.id) !== "absent")
    .flatMap((m) =>
      m.exercise_ids
        .filter((id) => allowed.has(id) && allExercises.find((e) => e.id === id)?.pattern === pattern)
        .map((id) => ({ machine: m, exercise: findExercise(id)! })),
    );
}

async function setMachine(t: Training, machineId: string, next: (m: MachineState) => MachineState): Promise<GymMachine> {
  const row = machineRow(t, machineId);
  const state = next(row ? { status: row.status, miss_count: row.miss_count } : { status: "unknown", miss_count: 0 });
  if (row) return update("gym_machines", row.id, state);
  return create("gym_machines", { machine_id: machineId, photo_path: null, ...state });
}

export const markFound = (t: Training, machineId: string) => setMachine(t, machineId, afterFound);
export const markMissing = (t: Training, machineId: string) => setMachine(t, machineId, afterMiss);

export function swapToday(profile: Profile, sessionId: string, slot: string, to: string, reason: SwapReason): Promise<Swap> {
  return create("swaps", { profile_id: profile.id, session_id: sessionId, from_exercise: slot, to_exercise: to, reason });
}

/** Swap for good: the machine is absent from this gym. Undo from the profile. */
export async function swapForGood(t: Training, profile: Profile, sessionId: string, slot: string, to: string, machineId: string): Promise<Swap> {
  await setMachine(t, machineId, afterPermanent);
  return create("swaps", { profile_id: profile.id, session_id: sessionId, from_exercise: slot, to_exercise: to, reason: "not_found", permanent: true });
}

export async function undoPermanent(t: Training, swap: Swap): Promise<void> {
  await softDelete("swaps", swap.id);
  const machineId = findExercise(swap.from_exercise)?.machine_id;
  if (machineId) await setMachine(t, machineId, afterUndo);
}
