import { describe, expect, test } from "vitest";
import { catchUpNote } from "./copy";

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
