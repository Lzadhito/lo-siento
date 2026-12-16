import { expect, test } from "vitest";
import * as copy from "./copy";

test("notification copy never judges", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|lost|streak|days? in a row)\b/i;
  for (const s of Object.values(copy)) expect(s, s).not.toMatch(banned);
});
