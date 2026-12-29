import { allExercises, findExercise, type Exercise } from "../../content";
import { levelBase, strengthOf, type LevelSet, type Strength } from "../../domain/progression/strengthLevel";
import type { EquipmentKind } from "../../domain/progression/progression";
import { equipmentKind, finishedSessions, type Training } from "../session/history";
import { automaticLoad, startLoadFor } from "../session/plan";

/** FB-075: the main moves per muscle group. Small side moves start so light that they would jump many levels. */
export const strengthGroups = [
  { id: "legs", name: "Legs", patterns: ["squat", "knee_flexion"] },
  { id: "glutes", name: "Glutes", patterns: ["hinge"] },
  { id: "chest", name: "Chest", patterns: ["horizontal_push"] },
  { id: "back", name: "Back", patterns: ["vertical_pull", "horizontal_pull"] },
  { id: "shoulders", name: "Shoulders", patterns: ["vertical_push"] },
  { id: "arms", name: "Arms", patterns: ["elbow_flexion", "elbow_extension"] },
] as const;
type Group = (typeof strengthGroups)[number];

export type MoveStrength = { exercise: Exercise; base: number; kind: EquipmentKind; now: Strength };
export type GroupStrength = { id: Group["id"]; name: string; best: MoveStrength };

/** Level 1's weight of a main move, or null for a move without a level: side moves, and those the app never adds weight to. */
export function baseOf(e: Exercise): number | null {
  if (!strengthGroups.some((g) => (g.patterns as readonly (string | null)[]).includes(e.pattern)) || !automaticLoad(e, "bodyweight")) return null;
  return levelBase(startLoadFor("tier_2", e.id), equipmentKind(e));
}

/** A move's level from these sessions, or null while it has none. */
function moveStrength(t: Training, exerciseId: string, sessionIds: readonly string[]): MoveStrength | null {
  const exercise = findExercise(exerciseId);
  const base = exercise ? baseOf(exercise) : null;
  if (!exercise || base === null) return null;
  const workouts = new Map<string, LevelSet[]>(sessionIds.map((id) => [id, []]));
  for (const s of t.sets) if (s.exercise_id === exerciseId) workouts.get(s.session_id)?.push({ kg: s.weight_kg ?? 0, reps: s.reps });
  return strengthFrom(exercise, base, [...workouts.values()]);
}

function strengthFrom(exercise: Exercise, base: number, workouts: LevelSet[][]): MoveStrength | null {
  const now = strengthOf(workouts, base);
  return now && { exercise, base, kind: equipmentKind(exercise), now };
}

const finishedIds = (t: Training) => finishedSessions(t).map((s) => s.id);

/** Each group with the level of its best main move. Groups without one are left out. */
export function groupStrengths(t: Training, sessionIds: readonly string[] = finishedIds(t)): GroupStrength[] {
  const done = new Set(t.sets.map((s) => s.exercise_id));
  const moves = allExercises.filter((e) => done.has(e.id)).flatMap((e) => moveStrength(t, e.id, sessionIds) ?? []);
  return byGroup(moves);
}

/** FB-083: a friend's groups, from the one set per move that friend_progress() picked by the same rule. */
export const friendStrengths = (sets: readonly (LevelSet & { exercise_id: string })[]): GroupStrength[] =>
  byGroup(
    sets.flatMap(({ exercise_id, kg, reps }) => {
      const exercise = findExercise(exercise_id);
      const base = exercise ? baseOf(exercise) : null;
      return exercise && base !== null ? (strengthFrom(exercise, base, [[{ kg, reps }, { kg, reps }]]) ?? []) : [];
    }),
  );

function byGroup(moves: MoveStrength[]): GroupStrength[] {
  return strengthGroups.flatMap(({ id, name, patterns }) => {
    const mine = moves.filter((m) => (patterns as readonly (string | null)[]).includes(m.exercise.pattern));
    return mine.length === 0 ? [] : [{ id, name, best: mine.reduce((a, b) => (b.now.score > a.now.score ? b : a)) }];
  });
}

/**
 * In a workout: the level of the muscle this move trains, with today's sets. One number per muscle, the same as on
 * Profile: moves take turns (FB-073), so a level per move would often be missing or look like a drop.
 */
export function strengthToday(t: Training, exerciseId: string, sessionId: string): { group: GroupStrength; /** This move holds the level. */ mine: boolean; isNew: boolean } | null {
  const pattern = findExercise(exerciseId)?.pattern;
  const id = strengthGroups.find((g) => (g.patterns as readonly (string | null | undefined)[]).includes(pattern))?.id;
  if (!id) return null;
  const before = finishedIds(t).filter((s) => s !== sessionId);
  const group = groupStrengths(t, [...before, sessionId]).find((g) => g.id === id);
  if (!group) return null;
  const was = groupStrengths(t, before).find((g) => g.id === id);
  const mine = group.best.exercise.id === exerciseId;
  return { group, mine, isNew: mine && was !== undefined && group.best.now.level > was.best.now.level };
}

/** The groups whose level this finished workout raised. A group's first level isn't one that went up. */
export function newLevels(t: Training, sessionId: string): GroupStrength[] {
  const upTo = finishedIds(t).slice(0, finishedIds(t).indexOf(sessionId) + 1);
  const before = groupStrengths(t, upTo.slice(0, -1));
  return groupStrengths(t, upTo).filter((g) => {
    const was = before.find((b) => b.id === g.id);
    return was !== undefined && g.best.now.level > was.best.now.level;
  });
}
