import { describe, expect, test } from "vitest";
import { applyTheme, readTheme, saveTheme, THEME_KEY } from "./theme";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("theme (FB-012)", () => {
  test("defaults to Arcade, dark when the phone is dark, ignores unknown values", () => {
    const s = mem();
    expect(readTheme(s, false)).toBe("arcade");
    expect(readTheme(s, true)).toBe("arcade-dark");
    s.setItem(THEME_KEY, "neon");
    expect(readTheme(s, false)).toBe("arcade");
  });
  test("a saved choice wins over the phone's dark mode; cartoon stays selectable", () => {
    const s = mem();
    s.setItem(THEME_KEY, "arcade");
    expect(readTheme(s, true)).toBe("arcade");
    s.setItem(THEME_KEY, "cartoon");
    expect(readTheme(s, true)).toBe("cartoon");
  });
  test("an old 'playful' choice becomes cartoon; calm stays calm", () => {
    const s = mem();
    s.setItem(THEME_KEY, "playful");
    expect(readTheme(s)).toBe("cartoon");
    s.setItem(THEME_KEY, "cupcake");
    expect(readTheme(s)).toBe("cupcake");
  });
  test("save stores it and sets data-theme on the page", () => {
    const s = mem();
    saveTheme("cupcake", s);
    expect(readTheme(s)).toBe("cupcake");
    expect(document.documentElement.getAttribute("data-theme")).toBe("cupcake");
    applyTheme("cartoon");
    expect(document.documentElement.getAttribute("data-theme")).toBe("cartoon");
  });
  test("a storage that throws falls back to the default", () => {
    expect(readTheme({ getItem: () => { throw new Error("blocked"); } }, false)).toBe("arcade");
  });
});
