import { expect, test } from "vitest";
import * as copy from "./copy";

test("notification copy never judges", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|lost|streak|days? in a row)\b/i;
  for (const v of Object.values(copy)) {
    const s = typeof v === "function" ? v("19:00") : v;
    expect(s, s).not.toMatch(banned);
  }
});
