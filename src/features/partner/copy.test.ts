import { expect, test } from "vitest";
import * as copy from "./copy";

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : typeof v === "function" ? [String((v as (...a: unknown[]) => string)("Bo", 2))] : Array.isArray(v) ? v.flatMap(strings) : [];

test("partner copy never judges", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|slacking|streak)\b/i;
  for (const s of Object.values(copy).flatMap(strings)) expect(s, s).not.toMatch(banned);
});
