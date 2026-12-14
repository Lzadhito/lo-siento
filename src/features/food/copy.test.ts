import { expect, test } from "vitest";
import * as copy from "./copy";

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : typeof v === "function" ? [String((v as (n: number) => string)(2))] : [];

test("food copy never judges", () => {
  const banned = /\b(fail|failed|cheat|bad|guilt|debt|streak|missed|over budget|too much|punish)\b/i;
  for (const s of Object.values(copy).flatMap(strings)) expect(s, s).not.toMatch(banned);
});
