import { describe, expect, test } from "vitest";

// Content is shared by everyone who uses the app, so it never names specific people.
const PERSON = /\b(dito|partner|wife|husband|istri|suami)\b/i;

const files = import.meta.glob<string>("./*.ts", { query: "?raw", import: "default", eager: true });
const contentFiles = Object.entries(files).filter(([path]) => !path.endsWith(".test.ts"));

describe("no person names in content", () => {
  test("content files are found", () => {
    expect(contentFiles.map(([path]) => path)).toContain("./programs.ts");
  });

  test.each(contentFiles)("%s names no person", (_path, source) => {
    expect(source).not.toMatch(PERSON);
  });

  test("the pattern catches names and labels", () => {
    for (const s of ["start_kg: { dito: 40 }", "partner: 20", "Wife: 4 kg", "istri"]) expect(s).toMatch(PERSON);
    for (const s of ["tier_1", "Glute bridge", "Partnered row"]) expect(s).not.toMatch(PERSON);
  });
});
