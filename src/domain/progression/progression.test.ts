import { describe, expect, test } from "vitest";
import {
  afterSet,
  applyMove,
  decrease,
  dropBy,
  goalFor,
  increase,
  increasesHeld,
  isCalibrating,
  nextLoad,
  parseLoad,
  repGoalFor,
  resultOf,
  stepDown,
  stepUp,
  topReps,
  workingLoad,
  type AfterSet,
  type EquipmentKind,
  type Load,
  type LoadedSet,
  type NextLoadInput, tooEasyLoad
} from "./progression";

const sets = (load: Load, reps: number[], rir: number | null = 2): LoadedSet[] => reps.map((r) => ({ load, reps: r, reps_in_reserve: rir }));

test("calibrating covers the first two sessions only", () => {
  expect([0, 1, 2].map(isCalibrating)).toEqual([true, true, false]);
});

describe("steps", () => {
  test("the buttons move by the smallest step the equipment has", () => {
    expect(stepUp(40, "machine")).toBe(42.5);
    expect(stepUp(8, "dumbbell")).toBe(9);
    expect(stepUp(10, "dumbbell")).toBe(12);
    expect(stepUp("bodyweight", "dumbbell")).toBe(4);
    expect(stepUp("bodyweight", "barbell")).toBe(10);
    expect(stepUp("bodyweight", "machine")).toBe("bodyweight");
    expect(stepUp(20, "barbell")).toBe(22.5);
    expect(stepDown(20, "barbell")).toBe(17.5);
    expect(stepDown(12, "dumbbell")).toBe(10);
    expect(stepDown(10, "dumbbell")).toBe(9);
  });
  test("an automatic step is about 5%, never under the smallest", () => {
    expect([10, 20, 60, 100, 200].map((l) => increase(l, "machine"))).toEqual([12.5, 22.5, 62.5, 105, 210]);
    expect([4, 9, 10, 30].map((l) => increase(l, "dumbbell"))).toEqual([5, 10, 12, 32]);
    expect(increase("bodyweight", "barbell")).toBe(10);
    expect(decrease(105, "machine")).toBe(100);
    expect(decrease(20, "machine")).toBe(17.5);
  });
  test("down never goes below the smallest load", () => {
    expect(stepDown(1, "dumbbell")).toBe("bodyweight");
    expect(stepDown(2.5, "machine")).toBe(2.5);
  });
  test("dropBy rounds to a settable load and always drops", () => {
    expect(dropBy(40, 0.2, "machine")).toBe(32.5);
    expect(dropBy(40, 0.1, "barbell")).toBe(35);
    expect(dropBy(20, 0.1, "machine")).toBe(17.5);
    expect(dropBy(5, 0.1, "machine")).toBe(2.5);
    expect(dropBy(8, 0.1, "dumbbell")).toBe(7);
  });
  test("the bigger the jump, the more reps first", () => {
    expect([5, 7.5, 10, 15, 17.5, 40].map((l) => topReps(l, "machine"))).toEqual([25, 20, 15, 15, 12, 12]);
    expect([4, 6, 7, 10, 14].map((l) => topReps(l, "dumbbell"))).toEqual([15, 15, 12, 15, 12]);
    expect(topReps("bodyweight", "dumbbell")).toBe(15);
  });
});

describe("working weight", () => {
  test("the heaviest weight used twice, else the last one", () => {
    expect(workingLoad([...sets(20, [10, 10]), ...sets(17.5, [10])])).toBe(20);
    expect(workingLoad([...sets(20, [10, 10]), ...sets(22.5, [8])])).toBe(20);
    expect(workingLoad([...sets(20, [10]), ...sets(17.5, [10])])).toBe(17.5);
    expect(workingLoad(sets("bodyweight", [10, 10]))).toBe("bodyweight");
  });
  test("while calibrating, a heavier last set is what it settled on", () => {
    const s = [...sets(20, [10, 10]), ...sets(22.5, [10])];
    expect(workingLoad(s, true)).toBe(22.5);
    expect(workingLoad([...sets(20, [10, 10]), ...sets(17.5, [10])], true)).toBe(20);
  });
});

const base: NextLoadInput = {
  kind: "machine",
  history: [sets(40, [12, 12, 12])],
  calibrating: false,
  painStopped: false,
  roughDay: false,
  held: false,
  needsAnswer: false,
  seconds: null,
};
const next = (o: Partial<NextLoadInput>) => nextLoad({ ...base, ...o });

describe("nextLoad", () => {
  test("all sets at 12 with 2 or more left: up", () => expect(next({})).toEqual({ from: 40, load: 42.5, reason: "up" }));
  test("not every set at the top: same", () => expect(next({ history: [sets(40, [12, 12, 11])] }).reason).toBe("keep"));
  test("one set is never enough", () => expect(next({ history: [sets(40, [12])] }).reason).toBe("keep"));
  test("12 with 1 left on a set: same", () => {
    expect(next({ history: [[...sets(40, [12, 12]), ...sets(40, [12], 1)], sets(40, [12, 12, 12], null)] })).toMatchObject({ load: 40, reason: "hard" });
  });

  test("never answers reps left: up after two sessions in a row at the same weight", () => {
    const top = sets(40, [12, 12, 12], null);
    expect(next({ history: [top] })).toMatchObject({ load: 40, reason: "once_more" });
    expect(next({ history: [top, top] })).toMatchObject({ load: 42.5, reason: "up" });
    expect(next({ history: [top, sets(37.5, [12, 12, 12], null)] }).reason).toBe("once_more");
    expect(next({ history: [top, sets(40, [12, 11, 12], null), top] }).reason).toBe("once_more");
  });
  test("a move that isn't back-safe needs an answer", () => {
    const top = sets(40, [12, 12, 12], null);
    expect(next({ history: [top, top], needsAnswer: true })).toMatchObject({ load: 40, reason: "needs_answer" });
    expect(next({ needsAnswer: true }).reason).toBe("up");
  });

  test("a big jump: 12 reps isn't enough at 10 kg, 15 is", () => {
    expect(next({ history: [sets(10, [12, 12, 12])] }).reason).toBe("keep");
    expect(next({ history: [sets(10, [15, 15, 15])] })).toMatchObject({ load: 12.5, reason: "up" });
  });

  test("best set under 8 twice in a row: down 10%", () => {
    expect(next({ history: [sets(40, [7, 6], 0), sets(40, [7, 7], 0)] })).toEqual({ from: 40, load: 35, reason: "weak" });
    expect(next({ history: [sets(40, [7, 6], 0), sets(40, [8, 7], 0)] }).reason).toBe("keep");
    expect(next({ history: [sets(40, [7, 6], 0)] }).reason).toBe("keep");
  });
  test("8 and 9 reps after an increase stay", () => {
    expect(next({ history: [sets(42.5, [9, 8, 8]), sets(42.5, [8, 8, 8]), sets(40, [12, 12, 12])] })).toMatchObject({ load: 42.5, reason: "keep" });
  });

  test("sharp pain: down 20%, whatever else happened", () => {
    expect(next({ painStopped: true })).toEqual({ from: 40, load: 32.5, reason: "pain" });
    expect(next({ painStopped: true, calibrating: true, held: true, roughDay: true }).reason).toBe("pain");
  });
  test("no increase on a held day, and a rough day doesn't lower it", () => {
    expect(next({ held: true })).toMatchObject({ load: 40, reason: "held" });
    expect(next({ held: true, roughDay: true, history: [sets(40, [7, 7], 0), sets(40, [7, 7], 0)] })).toMatchObject({ load: 40, reason: "held" });
  });
  test("a lighter last set doesn't lower the weight", () => {
    expect(next({ history: [[...sets(40, [10, 10]), ...sets(35, [10])]] })).toMatchObject({ from: 40, load: 40 });
  });

  test("carries: 10 seconds over on every set, twice, then up", () => {
    const carry = { kind: "dumbbell" as const, seconds: 30 };
    const long = sets(10, [40, 40], null);
    expect(next({ ...carry, history: [long] }).reason).toBe("once_more");
    expect(next({ ...carry, history: [long, long] })).toMatchObject({ load: 12, reason: "up" });
    expect(next({ ...carry, history: [long, long], held: true })).toMatchObject({ load: 10, reason: "held" });
    expect(next({ ...carry, history: [sets(10, [35, 40], null), long] }).reason).toBe("keep");
  });
});

test("no increases on low energy, a sore back, resting knees, or while pregnant", () => {
  const ok = { lowEnergy: false, back: false, kneeRestsThis: false, pregnant: false };
  expect(increasesHeld(ok)).toBe(false);
  for (const k of ["lowEnergy", "back", "kneeRestsThis", "pregnant"] as const) expect(increasesHeld({ ...ok, [k]: true })).toBe(true);
});

describe("set to set", () => {
  const s: AfterSet = { load: 40, kind: "machine", reps: 10, rir: null, formBroke: false, calibrating: false, raised: false, held: false };
  test("under 8 reps or broken form goes down, also on a held day", () => {
    expect(afterSet({ ...s, reps: 7 })).toBe("down");
    expect(afterSet({ ...s, formBroke: true, held: true })).toBe("down");
    expect(afterSet({ ...s, reps: 8, rir: 0 })).toBe("keep");
  });
  test("top reps with 5 left goes up once", () => {
    expect(afterSet({ ...s, reps: 12, rir: 5 })).toBe("up");
    expect(afterSet({ ...s, reps: 11, rir: 5 })).toBe("keep");
    expect(afterSet({ ...s, reps: 12, rir: 4 })).toBe("keep");
    expect(afterSet({ ...s, reps: 12, rir: 5, raised: true })).toBe("keep");
    expect(afterSet({ ...s, reps: 12, rir: 5, held: true })).toBe("keep");
    expect(afterSet({ ...s, reps: 20 })).toBe("keep"); // not answered
  });
  test("the first two sessions: 10 reps with 5 left, on every set", () => {
    expect(afterSet({ ...s, calibrating: true, rir: 5, raised: true })).toBe("up");
    expect(afterSet({ ...s, calibrating: true, rir: 4 })).toBe("keep");
    expect(afterSet({ ...s, load: 5, calibrating: true, rir: 5 })).toBe("up");
    expect(afterSet({ ...s, load: 7.5, calibrating: true, rir: 5, raised: true })).toBe("keep"); // 5 to 10 kg in one day is too much
  });
});

describe("goal", () => {
  const g = { load: 20 as Load, kind: "machine" as const, startReps: [10, 10, 10], seconds: null, held: false, last: sets(20, [10, 10, 10]) };
  test("one more rep on up to two sets below the top", () => {
    expect(goalFor(g)).toEqual({ each: [11, 11, 10] });
    expect(goalFor({ ...g, startReps: [12, 11, 10], last: sets(20, [12, 11, 10]) })).toEqual({ each: [12, 12, 11] });
    expect(goalFor({ ...g, startReps: [12, 12, 12], last: sets(20, [12, 12, 12]) })).toEqual({ each: [12, 12, 12] });
  });
  test("grows to 15 before a big jump", () => {
    expect(goalFor({ ...g, load: 10, startReps: [12, 12], last: sets(10, [12, 12]) })).toEqual({ each: [13, 13] });
  });
  test("a floor after the weight changed", () => {
    expect(goalFor({ ...g, load: 22.5 })).toEqual({ atLeast: 8 });
    expect(goalFor({ ...g, load: 17.5 })).toEqual({ atLeast: 10 });
  });
  test("carries: 5 seconds more", () => {
    expect(goalFor({ ...g, startReps: [30, 38], seconds: 30, last: sets(20, [30, 38], null) })).toEqual({ each: [35, 40] });
  });
  test("none the first time or on a held day", () => {
    expect(goalFor({ ...g, last: null })).toBeNull();
    expect(goalFor({ ...g, held: true })).toBeNull();
  });
});

/**
 * 12 weeks of 3 sessions with a simple lifter: reps come from the Epley estimate, strength grows a little every
 * session, later sets are a bit weaker, and nothing is chased past the goal.
 */
function simulate(kind: EquipmentKind, start: number, max: number, growth: number, answers: boolean) {
  const history: LoadedSet[][] = [];
  let load: Load = start;
  const loads = [start];
  const reasons: string[] = [];
  for (let n = 0; n < 36; n++) {
    const strength = max * (1 + growth) ** n;
    const last = history[0] ?? null;
    const same = last && workingLoad(last) === load;
    const startReps = [0, 1, 2].map((i) => (same ? last[i]!.reps : 10));
    const goal = goalFor({ last, load, kind, startReps, seconds: null, held: false });
    const calibrating = n < 2;
    let at: Load = load;
    let raised = false;
    const today: LoadedSet[] = [];
    for (let i = 0; i < 3; i++) {
      const can = Math.floor(30 * ((strength * (1 - 0.03 * i)) / (at as number) - 1));
      const want = goal === null ? 10 : "each" in goal ? goal.each[i]! : Math.max(goal.atLeast, 10);
      const reps = Math.max(1, Math.min(want, can));
      const rir = answers ? Math.min(5, can - reps) : null;
      today.push({ load: at, reps, reps_in_reserve: rir });
      const move = afterSet({ load: at, kind, reps, rir, formBroke: false, calibrating, raised, held: false });
      if (move === "up") raised = true;
      at = applyMove(at, kind, move);
    }
    history.unshift(today);
    const r = nextLoad({ ...base, kind, history, calibrating });
    load = r.load;
    loads.push(load as number);
    reasons.push(r.reason);
  }
  return { loads, reasons, strongest: max * (1 + growth) ** 35 };
}

describe("12 weeks", () => {
  const people: [string, EquipmentKind, number, number][] = [
    ["leg press", "machine", 40, 75],
    ["light machine", "machine", 5, 12],
    ["light dumbbell", "dumbbell", 4, 9],
    ["heavier dumbbell", "dumbbell", 10, 18],
    ["barbell", "barbell", 20, 40],
  ];
  for (const [name, kind, start, max] of people)
    for (const answers of [true, false])
      test(`${name}, ${answers ? "answers" : "never answers"} reps left: climbs, never bounces, never too heavy`, () => {
        const { loads, reasons, strongest } = simulate(kind, start, max, 0.01, answers);
        expect(loads.at(-1)).toBeGreaterThan(start);
        expect(reasons).not.toContain("weak");
        // Finding the first weight can take a step back; after that it only climbs.
        for (let i = 4; i < loads.length; i++) expect(loads[i], loads.join(" ")).toBeGreaterThanOrEqual(loads[i - 1]!);
        // Still a weight that can be done for 8 reps.
        expect(loads.at(-1)! * (1 + 8 / 30)).toBeLessThanOrEqual(strongest);
      });
});

describe("typed weight (FB-035)", () => {
  test("takes a comma or a dot, and keeps two decimals", () => {
    expect(["7.5", "7,5", " 22 ", ".5", "10.126"].map((t) => parseLoad(t, "machine"))).toEqual([7.5, 7.5, 22, 0.5, 10.13]);
  });
  test("0 is bodyweight, except on a machine", () => {
    expect(parseLoad("0", "dumbbell")).toBe("bodyweight");
    expect(parseLoad("0", "machine")).toBeNull();
  });
  test("anything unusable is null", () => {
    for (const t of ["", "abc", "-5", "1.2.3", "501", "1e2"]) expect(parseLoad(t, "dumbbell"), t).toBeNull();
  });
  test("steps from a typed weight stay clean", () => {
    expect(stepUp(22.35, "machine")).toBe(24.85);
    expect(stepDown(8.1, "dumbbell")).toBe(7.1);
  });
});

test("resultOf only counts the sets at the working weight", () => {
  expect(resultOf([...sets(40, [12, 12]), ...sets(35, [8], 0)], 40, "machine")).toBe("strong");
});

describe("tooEasyLoad (FB-052)", () => {
  const sets = (load: number | "bodyweight", reps: number[], rir: number | null = null) => reps.map((r) => ({ load, reps: r, reps_in_reserve: rir }));
  const at = { kind: "machine" as const, calibrating: false, held: false, needsAnswer: false, seconds: null };
  test("10 or more reps on every set: up one step", () => {
    expect(tooEasyLoad({ ...at, sets: sets(40, [10, 10, 11]) })).toBe(42.5);
    expect(tooEasyLoad({ ...at, sets: sets(40, [10, 9, 11]) })).toBeNull();
    expect(tooEasyLoad({ ...at, sets: sets(40, [12]) })).toBeNull();
  });
  test("a big step stays off", () => {
    expect(tooEasyLoad({ ...at, sets: sets(5, [12, 12, 12]) })).toBeNull();
    expect(tooEasyLoad({ ...at, kind: "dumbbell", sets: sets("bodyweight", [12, 12]) })).toBeNull();
  });
  test("held days, seconds and little left keep the weight", () => {
    expect(tooEasyLoad({ ...at, held: true, sets: sets(40, [12, 12]) })).toBeNull();
    expect(tooEasyLoad({ ...at, seconds: 30, sets: sets(40, [40, 40]) })).toBeNull();
    expect(tooEasyLoad({ ...at, sets: sets(40, [10, 10], 1) })).toBeNull();
    expect(tooEasyLoad({ ...at, needsAnswer: true, sets: sets(40, [10, 10]) })).toBeNull();
    expect(tooEasyLoad({ ...at, needsAnswer: true, sets: sets(40, [10, 10], 3) })).toBe(42.5);
  });
});

describe("rep goal for a move with no weight (FB-093)", () => {
  const last = [{ reps: 6, reps_in_reserve: null, load: "bodyweight" as const }];
  const ask = (startReps: number[], held = false) => repGoalFor({ last, load: "bodyweight", startReps, top: 10, held });
  test("one more rep in the sets below the top", () => expect(ask([6, 10])).toEqual({ each: [7, 10] }));
  test("says so when every set is at the top", () => expect(ask([10, 11])).toBe("top"));
  test("nothing to push for on a held day", () => expect(ask([6], true)).toBeNull());
});
