import { describe, expect, test } from "vitest";
import { allExercises, findExercise } from "../../content";
import type { SetLog, WorkoutSession } from "../../data/types";
import { emptyTraining, type Training } from "../session/history";
import { baseOf, groupStrengths, newLevels, strengthToday } from "./strength";

type Done = { id: string; open?: boolean; sets: [exercise: string, kg: number | null, ...reps: number[]][] };
/** Workouts in order, one a day. */
const training = (...workouts: Done[]): Training => ({
  ...emptyTraining,
  sessions: workouts.map((w, i) => ({ id: w.id, finished_at: w.open ? null : `2026-12-0${i + 1}T04:00:00.000Z` }) as WorkoutSession),
  sets: workouts.flatMap((w) => w.sets.flatMap(([exercise_id, weight_kg, ...reps]) => reps.map((r, n) => ({ session_id: w.id, exercise_id, weight_kg, reps: r, set_no: n + 1 }) as SetLog))),
});
const levels = (t: Training) => Object.fromEntries(groupStrengths(t).map((g) => [g.id, [g.best.exercise.id, g.best.now.level]]));

describe("strength levels (FB-075)", () => {
  test("every main move that the app adds weight to has a level 1 weight", () => {
    const main = ["squat", "knee_flexion", "hinge", "horizontal_push", "vertical_pull", "horizontal_pull", "vertical_push", "elbow_flexion", "elbow_extension"];
    const without = allExercises.filter((e) => main.includes(e.pattern ?? "") && baseOf(e) === null).map((e) => e.id);
    expect(without.sort()).toEqual(["assisted_pullup_machine", "ball_leg_curl", "band_pulldown", "bar_row", "bench_dip", "floor_get_up", "glute_bridge", "incline_pushup", "negative_pullup", "pike_pushup", "pushup"]);
    expect([baseOf(findExercise("chest_press")!), baseOf(findExercise("goblet_squat")!), baseOf(findExercise("hip_thrust")!)]).toEqual([10, 4, 10]);
  });

  test("side moves, carries and warm-ups have none", () => {
    for (const id of ["seated_lateral_raise", "farmer_carry", "standing_calf_raise", "bike_warmup"]) expect(baseOf(findExercise(id)!)).toBeNull();
  });

  test("a group takes its best move, and one without weight is left out", () => {
    const t = training({ id: "a", sets: [["chest_press", 20, 10, 10], ["cable_chest_press", 7.5, 10, 10], ["glute_bridge", null, 15, 15]] });
    expect(levels(t)).toEqual({ chest: ["chest_press", 8] });
  });

  test("an open workout counts on its own card, not on Profile", () => {
    const t = training({ id: "a", sets: [["chest_press", 20, 10, 10]] }, { id: "b", open: true, sets: [["chest_press", 22.5, 10, 10]] });
    expect(strengthToday(t, "chest_press", "b")).toMatchObject({ isNew: true, mine: true, group: { best: { now: { level: 9 } } } });
    expect(levels(t)).toEqual({ chest: ["chest_press", 8] });
    expect(strengthToday(t, "farmer_carry", "b")).toBeNull();
  });

  test("the first set at a new weight is not a new level yet", () => {
    const t = training({ id: "a", sets: [["chest_press", 20, 10, 10]] }, { id: "b", open: true, sets: [["chest_press", 22.5, 10]] });
    expect(strengthToday(t, "chest_press", "b")).toMatchObject({ isNew: false, group: { best: { now: { level: 8 } } } });
  });

  test("a chest move done for the first time shows the chest level, held by another move", () => {
    const t = training({ id: "a", sets: [["chest_press", 20, 10, 10]] }, { id: "b", open: true, sets: [["db_floor_press", 4, 10, 10]] });
    expect(strengthToday(t, "db_floor_press", "b")).toMatchObject({ mine: false, isNew: false, group: { name: "Chest", best: { exercise: { id: "chest_press" }, now: { level: 8 } } } });
    expect(strengthToday(t, "shoulder_press", "b")).toBeNull();
  });

  test("the finish shows only groups that went up", () => {
    const t = training(
      { id: "a", sets: [["chest_press", 20, 10, 10], ["leg_press", 40, 10, 10]] },
      { id: "b", sets: [["chest_press", 22.5, 10, 10], ["leg_press", 35, 10, 10], ["shoulder_press", 10, 10, 10]] },
    );
    expect(newLevels(t, "b").map((g) => [g.id, g.best.now.level])).toEqual([["chest", 9]]);
    expect(newLevels(t, "a")).toEqual([]);
  });
});
