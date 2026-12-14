import { exercises, machines, programs, sessionOrder, type Exercise, type Target } from "../../content";
import type { Profile } from "../../data/types";
import { baseSets } from "../../domain/week/week";
import { setsForToday, isLegExercise, type KneeStatus } from "../../domain/safety/safety";
import { glutePick, nextTemplate, warmupChoices, type Template } from "../../domain/session/session";
import type { EquipmentKind, Load } from "../../domain/progression/progression";
import {
  finishedSessions,
  heavySorenessLast,
  kneeModeNow,
  lastSetsFor,
  loadFromKg,
  settingFor,
  type Training,
} from "./history";

export type PlanItem = {
  exercise: Exercise;
  machineName: string | null;
  target: Target;
  sets: number;
  load: Load;
  kind: EquipmentKind;
  /** The glute slot: the hip thrust is on offer. */
  offerThrust: boolean;
  /** Leg exercise skipped today because of knee pain. */
  skipped: boolean;
};

export type Today = {
  template: Template;
  sets: number;
  kneeMode: boolean;
  warmup: { recommended: string; options: { id: string; name: string }[] };
  core: { exercises: Exercise[]; rounds: number; holdSeconds: number };
  items: PlanItem[];
  cardio: { exercise: Exercise; minutes: { min: number; max: number } };
};

const byId = new Map(exercises.map((e) => [e.id, e]));
const exercise = (id: string) => {
  const e = byId.get(id);
  if (!e) throw new Error(`unknown exercise ${id}`);
  return e;
};

const pickChoice = <T,>(v: T | { recommended: T }): T =>
  typeof v === "object" && v !== null && "recommended" in v ? (v as { recommended: T }).recommended : (v as T);

/** Bodyweight-only slots: they change through the hip-thrust offer, not by adding weight. */
const BODYWEIGHT_ONLY = new Set(["glute_bridge", "hip_thrust"]);
export const equipmentKind = (e: Exercise): EquipmentKind => (e.machine_id ? "machine" : "dumbbell");
/** Carries are timed and their load is set by hand, so auto progression leaves them alone. */
export const isTimed = (e: Exercise) => e.pattern === "carry";
export const isBodyweightOnly = (id: string) => BODYWEIGHT_ONLY.has(id);

export function startLoad(tier: string, item: { start_load: Record<string, unknown> }): Load {
  const raw = item.start_load[tier] ?? item.start_load["tier_2"];
  return pickChoice(raw as Load | { recommended: Load });
}

export type TodayInput = {
  profile: Profile;
  training: Training;
  now: string;
  lowEnergy: boolean;
  knee: KneeStatus;
  /** Slot choice made on the screen, e.g. the hip thrust. */
  chosen?: Record<string, string>;
};

export function buildToday({ profile, training, now, lowEnergy, knee, chosen = {} }: TodayInput): Today {
  const finished = finishedSessions(training);
  const template = nextTemplate(
    finished.map((s) => ({ template: s.template, finished_at: s.finished_at! })),
  );
  const sets = setsForToday(baseSets(finished[0]?.finished_at ?? null, now), {
    lowEnergy,
    heavySorenessLast: heavySorenessLast(training),
  });
  const kneeMode = kneeModeNow(training) || knee !== "none";
  const tier = profile.tier ?? "tier_2";
  const program = programs.find((p) => p.id === template)!;

  const items = program.items.map((item): PlanItem => {
    const rec = pickChoice(item.exercise);
    const glute = rec === "glute_bridge" ? glutePick(lastSetsFor(training, "glute_bridge")) : null;
    const slotKey = glute ? "glute" : rec;
    const id = glute ? (chosen[slotKey] ?? glute.recommended) : rec;
    const e = exercise(id);
    const saved = loadFromKg(settingFor(training, id)?.current_weight_kg ?? null);
    return {
      exercise: e,
      machineName: machines.find((m) => m.id === e.machine_id)?.name_id ?? null,
      target: item.target,
      sets,
      load: saved ?? startLoad(tier, item),
      kind: equipmentKind(e),
      offerThrust: glute?.offerThrust ?? false,
      skipped: knee === "stop_legs" && isLegExercise(e.pattern),
    };
  });

  const wu = warmupChoices(
    sessionOrder.warmup.options.map((id) => {
      const e = exercise(id);
      return { id, ...(e.knee_heavy ? { knee_heavy: true as const } : {}), ...(e.experienced_only ? { experienced_only: true as const } : {}) };
    }),
    sessionOrder.warmup.recommended,
    kneeMode,
  );

  return {
    template,
    sets,
    kneeMode,
    warmup: { recommended: wu.recommended, options: wu.options.map((id) => ({ id, name: exercise(id).name })) },
    core: {
      exercises: sessionOrder.core.exercise_ids.map(exercise),
      rounds: sessionOrder.core.rounds,
      holdSeconds: sessionOrder.core.hold_seconds,
    },
    items,
    cardio: { exercise: exercise(sessionOrder.cardio.exercise_id), minutes: sessionOrder.cardio.minutes },
  };
}
