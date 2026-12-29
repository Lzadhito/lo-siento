import { expect, test } from "vitest";
import * as copy from "./copy";

const strings = (v: unknown): string[] =>
  typeof v === "string" ? [v] : typeof v === "function" ? [String((v as (a: unknown) => string)(2))] : v && typeof v === "object" ? Object.values(v).flatMap(strings) : [];

test("landing copy never judges, and never promises a notification", () => {
  const banned = /\b(fail|failed|debt|missed|lazy|behind|lost|streak|excuse|notification|notify)\b/i;
  for (const s of Object.values(copy).flatMap(strings)) expect(s, s).not.toMatch(banned);
});
