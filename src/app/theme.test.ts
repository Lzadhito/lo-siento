import { describe, expect, test } from "vitest";
import { applyTheme, readTheme, saveTheme, THEME_KEY } from "./theme";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("theme (FB-012)", () => {
  test("defaults to calm cupcake, ignores unknown values", () => {
    const s = mem();
    expect(readTheme(s)).toBe("cupcake");
    s.setItem(THEME_KEY, "neon");
    expect(readTheme(s)).toBe("cupcake");
  });
  test("save stores it and sets data-theme on the page", () => {
    const s = mem();
    saveTheme("playful", s);
    expect(readTheme(s)).toBe("playful");
    expect(document.documentElement.getAttribute("data-theme")).toBe("playful");
    applyTheme("cupcake");
    expect(document.documentElement.getAttribute("data-theme")).toBe("cupcake");
  });
  test("a storage that throws falls back to calm", () => {
    expect(readTheme({ getItem: () => { throw new Error("blocked"); } })).toBe("cupcake");
  });
});
