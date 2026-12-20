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
