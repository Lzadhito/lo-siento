/**
 * FB-012 / 20 Dec: look of the app on this phone. A device preference, so it lives in localStorage, not in the
 * synced profile. Two looks only: Light (`arcade`) and Dark (`arcade-dark`). Light is the default, whatever the
 * phone's own dark mode says. Looks saved by older builds (cartoon, calm, playful) read as Light.
 */
export const THEMES = [
  { id: "arcade", label: "Light" },
  { id: "arcade-dark", label: "Dark" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_KEY = "lo-siento:theme";
export const LIGHT_THEME: ThemeId = "arcade";
export const DARK_THEME: ThemeId = "arcade-dark";
export const DEFAULT_THEME: ThemeId = LIGHT_THEME;

const valid = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

export function readTheme(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): ThemeId {
  try {
    const v = storage?.getItem(THEME_KEY);
    return valid(v) ? v : DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
}

export function applyTheme(id: ThemeId, root: HTMLElement | undefined = globalThis.document?.documentElement): void {
  root?.setAttribute("data-theme", id);
}

export function saveTheme(id: ThemeId, storage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(THEME_KEY, id);
  } catch {
    // Private mode or full storage: the look still changes for this visit.
  }
  applyTheme(id);
}

/** FB-066: the app's colors, on top of Light or Dark. Also a device preference. The colors live in palettes.css. */
export const PALETTES = [
  { id: "blue", label: "Blue" },
  { id: "grape", label: "Grape" },
  { id: "berry", label: "Berry" },
  { id: "mint", label: "Mint" },
  { id: "peach", label: "Peach" },
] as const;
export type PaletteId = (typeof PALETTES)[number]["id"];
export const PALETTE_KEY = "lo-siento:palette";
export const DEFAULT_PALETTE: PaletteId = "blue";

export function readPalette(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): PaletteId {
  try {
    const v = storage?.getItem(PALETTE_KEY);
    return PALETTES.find((p) => p.id === v)?.id ?? DEFAULT_PALETTE;
  } catch {
    return DEFAULT_PALETTE;
  }
}

/** Blue is the base look, so it needs no attribute. */
export function applyPalette(id: PaletteId, root: HTMLElement | undefined = globalThis.document?.documentElement): void {
  if (id === DEFAULT_PALETTE) root?.removeAttribute("data-palette");
  else root?.setAttribute("data-palette", id);
}

export function savePalette(id: PaletteId, storage: Pick<Storage, "setItem"> | undefined = globalThis.localStorage): void {
  try {
    storage?.setItem(PALETTE_KEY, id);
  } catch {
    // Private mode or full storage: the colors still change for this visit.
  }
  applyPalette(id);
}
