/**
 * FB-012 / FB-012b: look of the app on this phone. A device preference (like dark mode), so it lives in
 * localStorage, not in the synced profile. Default is the bold cartoon look; Calm (cupcake) is one tap away.
 */
export const THEMES = [
  { id: "cartoon", label: "Cartoon" },
  { id: "cupcake", label: "Calm" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_KEY = "lo-siento:theme";
export const DEFAULT_THEME: ThemeId = "cartoon";

/** Older builds stored "playful"; it grew into the cartoon look. */
const LEGACY: Record<string, ThemeId> = { playful: "cartoon" };

const valid = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

export function readTheme(storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage): ThemeId {
  try {
    const v = storage?.getItem(THEME_KEY);
    if (valid(v)) return v;
    return (v && LEGACY[v]) || DEFAULT_THEME;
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
