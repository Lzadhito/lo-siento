import { describe, expect, test } from "vitest";
import { findExercise, packages, programs, slotVariants } from "./index";

// Every main muscle gets its weekly minimum (docs/CONTENT.md "Weekly sets per muscle"): 1 for the main muscle of a
// move, half for a helper, at the fewest recommended days, 3 sets on main moves, in the lightest week of the rotation.
type Muscle = "chest" | "back" | "shoulders" | "quads" | "glutes" | "hamstrings" | "calves" | "biceps" | "triceps";
const minimum: Record<Muscle, number> = { chest: 6, back: 6, shoulders: 6, quads: 6, glutes: 6, hamstrings: 4, calves: 4, biceps: 3, triceps: 3 };

const press: Partial<Record<Muscle, number>> = { chest: 1, triceps: 0.5, shoulders: 0.5 };
const overhead: Partial<Record<Muscle, number>> = { shoulders: 1, triceps: 0.5 };
const pull: Partial<Record<Muscle, number>> = { back: 1, biceps: 0.5 };
const squat: Partial<Record<Muscle, number>> = { quads: 1, glutes: 0.5 };
const hinge: Partial<Record<Muscle, number>> = { glutes: 1, hamstrings: 0.5 };
const byPattern: Record<string, Partial<Record<Muscle, number>>> = {
  horizontal_push: press, vertical_push: overhead, vertical_pull: pull, horizontal_pull: pull, squat, hinge,
  knee_flexion: { hamstrings: 1 }, calf_raise: { calves: 1 }, elbow_flexion: { biceps: 1 }, elbow_extension: { triceps: 1 },
  side_raise: { shoulders: 1 }, rear_fly: { shoulders: 1 }, hip_abduction: { glutes: 1 },
};
/** Moves whose pattern says more than the move does. */
const own: Record<string, Partial<Record<Muscle, number>>> = {
  chest_fly_machine: { chest: 1 },
  straight_arm_pulldown: { back: 1 },
  leg_extension_machine: { quads: 1 },
  face_pull: { shoulders: 1 },
};

type Move = { exercise: string; sets?: number };
const count = (sessions: Move[][]) => {
  const total = Object.fromEntries(Object.keys(minimum).map((m) => [m, 0])) as Record<Muscle, number>;
  for (const s of sessions) for (const { exercise, sets = 3 } of s) {
    const e = findExercise(exercise)!;
    for (const [m, share] of Object.entries(own[exercise] ?? byPattern[e.pattern!] ?? {})) total[m as Muscle] += sets * share;
  }
  return total;
};
const check = (name: string, weeks: Move[][][]) => {
  for (const week of weeks) for (const [m, n] of Object.entries(count(week))) expect(n, `${name}: ${m}`).toBeGreaterThanOrEqual(minimum[m as Muscle]);
};

describe("weekly sets per muscle", () => {
  test("every package, whichever session the week starts on", () => {
    for (const p of packages) {
      const days = Number(p.days[0]);
      check(p.name, p.sessions.map((_, from) => Array.from({ length: days }, (_, i) => p.sessions[(from + i) % p.sessions.length]!.items)));
    }
  });

  // The ACSM guideline Quick and Split are built on (src/content/guideline.ts): every main muscle on 2 days a week,
  // and in a Split about 10 sets for each big one. Calves and arms are small.
  test("Quick and Split meet the guideline", () => {
    const big: Muscle[] = ["chest", "back", "shoulders", "quads", "glutes", "hamstrings"];
    const small: Muscle[] = ["calves", "biceps", "triceps"];
    const twice = (name: string, week: Move[][]) => {
      for (const m of [...big, ...small]) expect(week.filter((d) => count([d])[m] > 0).length, `${name}: ${m} days`).toBeGreaterThanOrEqual(2);
    };
    for (const p of packages.filter((x) => x.way)) {
      const days = Number(p.days[0]);
      for (let from = 0; from < p.sessions.length; from++) {
        const week = Array.from({ length: days }, (_, i) => p.sessions[(from + i) % p.sessions.length]!.items);
        twice(p.name, week);
        if (p.way !== "split") continue;
        for (const m of big) expect(count(week)[m], `${p.name}: ${m}`).toBeGreaterThanOrEqual(10);
        for (const m of small) expect(count(week)[m], `${p.name}: ${m}`).toBeGreaterThanOrEqual(6);
      }
    }
  });

  test("full body on 2 days, whichever moves have their turn", () => {
    const [a, b] = programs.map((p) => p.items.map((i) => ({ exercise: typeof i.exercise === "string" ? i.exercise : i.exercise.recommended, sets: i.sets })));
    const variants = (moves: { exercise: string; sets?: number }[]) =>
      moves.reduce<Move[][]>((all, m) => all.flatMap((list) => (slotVariants[m.exercise] ?? [m.exercise]).map((exercise) => [...list, { ...m, exercise }])), [[]]);
    const lowest = (lists: Move[][]) =>
      Object.fromEntries(Object.keys(minimum).map((m) => [m, Math.min(...lists.map((l) => count([l])[m as Muscle]))]));
    const [la, lb] = [lowest(variants(a!)), lowest(variants(b!))];
    for (const [m, min] of Object.entries(minimum)) expect(la[m]! + lb[m]!, m).toBeGreaterThanOrEqual(min);
  });
});
