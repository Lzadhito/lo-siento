import { expect, test } from "vitest";
import * as copy from "./copy";

const strings = (v: unknown): string[] => (typeof v === "string" ? [v] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : []);

test("copy never judges", () => {
  const banned = /\b(fail|failed|failure|debt|streak|missed|lazy|punish|behind|overdue)\b/i;
  for (const s of strings(copy)) expect(s, s).not.toMatch(banned);
});
