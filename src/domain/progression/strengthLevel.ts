import { FIRST_BARBELL_KG, FIRST_DUMBBELL_KG, LEVEL_REPS, LEVEL_SHARE, LOAD_MAX_KG, ROAD_AHEAD, TOP_REPS_BY_STEP } from "../constants";
import { kgOf, stepDown, stepUp, type EquipmentKind, type Load } from "./progression";

export type LevelSet = { kg: number; reps: number };
/** How strong a move is: its level, how far to the next one (0 to 1), and the set that got there. */
export type Strength = { level: number; toNext: number; set: LevelSet; score: number };
export type Stop = LevelSet & { level: number; state: "done" | "here" | "next" | "ahead" };

/** The most reps the app ever asks for before the weight goes up. */
const MOST_REPS = Math.max(...TOP_REPS_BY_STEP.map(([, reps]) => reps));

/** Epley: more weight and more reps both count. */
const score = (s: LevelSet) => s.kg * (1 + Math.min(s.reps, MOST_REPS) / 30);

/** Level 1's weight: the move's lighter start, or the first weight the app adds. Null when there is none. */
export function levelBase(start: Load, kind: EquipmentKind): number | null {
  if (start !== "bodyweight") return start > 0 ? start : null;
  return kind === "dumbbell" ? FIRST_DUMBBELL_KG : kind === "barbell" ? FIRST_BARBELL_KG : null;
}

/** 1 at the base, one more per LEVEL_SHARE. Not rounded; the tiny extra keeps exact steps from landing just under. */
const position = (s: LevelSet, base: number) =>
  Math.max(1, 1 + Math.log(score(s) / score({ kg: base, reps: LEVEL_REPS })) / Math.log(1 + LEVEL_SHARE) + 1e-9);
const levelOf = (s: LevelSet, base: number) => Math.floor(position(s, base));

/**
 * The best a move has ever been, so it never drops (RULES.md "Strength levels"). Each workout counts with its
 * second-best set: one lucky set or a typo makes no level. Null before the first workout with two weighted sets.
 */
export function strengthOf(workouts: readonly LevelSet[][], base: number): Strength | null {
  const best = workouts
    .flatMap((sets) => sets.filter((s) => s.kg > 0 && s.reps > 0).sort((a, b) => score(b) - score(a)).slice(1, 2))
    .reduce<LevelSet | null>((a, b) => (a && score(a) >= score(b) ? a : b), null);
  if (!best) return null;
  const at = position(best, base);
  return { level: Math.floor(at), toNext: at % 1, set: best, score: score(best) / base };
}

/** The road, bottom to top: the last weight passed, the best set, then the weights that each give a higher level. */
export function roadOf(now: Strength, base: number, kind: EquipmentKind): Stop[] {
  const at = (kg: number): LevelSet & { level: number } => ({ kg, reps: LEVEL_REPS, level: levelOf({ kg, reps: LEVEL_REPS }, base) });
  const ahead: Stop[] = [];
  let level = now.level;
  for (let kg = kgOf(stepUp(now.set.kg, kind)); ahead.length < ROAD_AHEAD && kg <= LOAD_MAX_KG; kg = kgOf(stepUp(kg, kind))) {
    const stop = at(kg);
    if (stop.level <= level) continue;
    level = stop.level;
    ahead.push({ ...stop, state: ahead.length === 0 ? "next" : "ahead" });
  }
  let below = now.set.kg;
  while (below > 0 && at(below).level >= now.level) {
    const lower = kgOf(stepDown(below, kind));
    if (lower >= below) break;
    below = lower;
  }
  const done: Stop[] = below > 0 && at(below).level < now.level ? [{ ...at(below), state: "done" }] : [];
  return [...done, { ...now.set, level: now.level, state: "here" }, ...ahead];
}
