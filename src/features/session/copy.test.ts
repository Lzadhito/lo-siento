import { describe, expect, test } from "vitest";
import { catchUpNote } from "./copy";
import { calibrationMove, goalText, guideCopy, loadReason, loadReasonTimed, ownWeightHint, stayedManual } from "../safety/copy";

describe("shorter week note (FB-039)", () => {
  test("says what today and the next day hold", () => {
    expect(catchUpNote({ pick: "upper", days: 2, extra: ["upper"] }, true)).toBe("2 days left this week: Upper body today, Legs & glutes next. One extra set on the main lifts.");
    expect(catchUpNote({ pick: "legs", days: 1, extra: ["legs"] }, false)).toBe("Last day of this week, so today is Legs & glutes.");
    expect(catchUpNote({ pick: null, days: 1, extra: ["upper", "legs"] }, true)).toBe("Last day of this week, so today covers your whole body. One extra set on the main lifts.");
  });
  test("nothing to say when nothing changed", () => {
    expect(catchUpNote(null, false)).toBeNull();
    expect(catchUpNote({ pick: null, days: 1, extra: ["upper", "legs"] }, false)).toBeNull();
  });
  test("never judges (rule 3)", () => {
    for (const pick of ["upper", "legs", null] as const)
      for (const days of [1, 3]) expect(catchUpNote({ pick, days, extra: ["upper"] }, true)).not.toMatch(/miss|behind|debt|fail|catch|make up|should/i);
  });
});

describe("weight and goal copy (FB-045)", () => {
  test("never judges (rule 3)", () => {
    const all = [loadReason, loadReasonTimed, guideCopy, calibrationMove, ownWeightHint].flatMap((c) => Object.values(c));
    for (const line of [...all, stayedManual]) expect(line).not.toMatch(/miss|behind|debt|fail|lazy|should|bad|weak/i);
  });
  test("goal", () => {
    expect(goalText({ each: [11, 11, 10] }, "reps")).toBe("goal 11, 11, 10 reps");
    expect(goalText({ atLeast: 8 }, "reps")).toBe("goal 8 reps or more");
  });
});
