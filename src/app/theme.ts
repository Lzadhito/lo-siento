/**
 * FB-012: look of the app on this phone. A device preference (like dark mode), so it lives in
 * localStorage, not in the synced profile. Default is the calm cupcake theme.
 */
export const THEMES = [
  { id: "cupcake", label: "Calm" },
  { id: "playful", label: "Playful" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_KEY = "lo-siento:theme";

const valid = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

export function readTheme(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): ThemeId {
  try {
    const v = storage?.getItem(THEME_KEY);
    return valid(v) ? v : "cupcake";
  } catch {
    return "cupcake";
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
