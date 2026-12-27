import { describe, expect, test } from "vitest";
import { applyTheme, PALETTE_KEY, PALETTES, readPalette, readTheme, savePalette, saveTheme, THEME_KEY } from "./theme";

const mem = () => {
  const m = new Map<string, string>();
  return { getItem: (k: string) => m.get(k) ?? null, setItem: (k: string, v: string) => void m.set(k, v) };
};

describe("theme (FB-012)", () => {
  test("defaults to Light and ignores unknown values", () => {
    const s = mem();
    expect(readTheme(s)).toBe("arcade");
    s.setItem(THEME_KEY, "neon");
    expect(readTheme(s)).toBe("arcade");
  });
  test("a saved Dark choice is kept", () => {
    const s = mem();
    s.setItem(THEME_KEY, "arcade-dark");
    expect(readTheme(s)).toBe("arcade-dark");
  });
  test("looks from older builds (cartoon, calm, playful) read as Light", () => {
    const s = mem();
    for (const old of ["cartoon", "cupcake", "playful"]) {
      s.setItem(THEME_KEY, old);
      expect(readTheme(s)).toBe("arcade");
    }
  });
  test("save stores it and sets data-theme on the page", () => {
    const s = mem();
    saveTheme("arcade-dark", s);
    expect(readTheme(s)).toBe("arcade-dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("arcade-dark");
    applyTheme("arcade");
    expect(document.documentElement.getAttribute("data-theme")).toBe("arcade");
  });
  test("a storage that throws falls back to Light", () => {
    expect(readTheme({ getItem: () => { throw new Error("blocked"); } })).toBe("arcade");
  });
});

describe("palette (FB-066)", () => {
  test("defaults to Blue and ignores unknown values", () => {
    const s = mem();
    expect(readPalette(s)).toBe("blue");
    s.setItem(PALETTE_KEY, "neon");
    expect(readPalette(s)).toBe("blue");
    expect(readPalette({ getItem: () => { throw new Error("blocked"); } })).toBe("blue");
  });
  test("a saved palette is kept and doesn't touch Light or Dark", () => {
    const s = mem();
    applyTheme("arcade-dark");
    for (const { id } of PALETTES.filter((p) => p.id !== "blue")) {
      savePalette(id, s);
      expect(readPalette(s)).toBe(id);
      expect(document.documentElement.getAttribute("data-palette")).toBe(id);
    }
    savePalette("blue", s);
    expect(readPalette(s)).toBe("blue");
    expect(document.documentElement.hasAttribute("data-palette")).toBe(false);
    expect(document.documentElement.getAttribute("data-theme")).toBe("arcade-dark");
  });
});
