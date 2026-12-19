/**
 * FB-012 / FB-012b / 19 Dec palette: look of the app on this phone. A device preference (like dark mode), so it
 * lives in localStorage, not in the synced profile. With no choice saved, the playful Arcade look follows the
 * phone's light or dark setting. The older Cartoon look and Calm (cupcake) stay one tap away.
 */
export const THEMES = [
  { id: "arcade", label: "Arcade" },
  { id: "arcade-dark", label: "Arcade dark" },
  { id: "cartoon", label: "Cartoon" },
  { id: "cupcake", label: "Calm" },
] as const;
export type ThemeId = (typeof THEMES)[number]["id"];
export const THEME_KEY = "lo-siento:theme";
export const DEFAULT_THEME: ThemeId = "arcade";
export const DEFAULT_DARK_THEME: ThemeId = "arcade-dark";

/** The default for this phone: Arcade, dark when the phone is in dark mode. */
export function defaultTheme(prefersDark: boolean = systemPrefersDark()): ThemeId {
  return prefersDark ? DEFAULT_DARK_THEME : DEFAULT_THEME;
}

function systemPrefersDark(): boolean {
  try {
    return globalThis.matchMedia?.("(prefers-color-scheme: dark)").matches ?? false;
  } catch {
    return false;
  }
}

/** Older builds stored "playful"; it grew into the cartoon look. */
const LEGACY: Record<string, ThemeId> = { playful: "cartoon" };

const valid = (v: unknown): v is ThemeId => THEMES.some((t) => t.id === v);

export function readTheme(
  storage: Pick<Storage, "getItem"> | undefined = globalThis.localStorage,
  prefersDark?: boolean,
): ThemeId {
  try {
    const v = storage?.getItem(THEME_KEY);
    if (valid(v)) return v;
    return (v && LEGACY[v]) || defaultTheme(prefersDark);
  } catch {
    return defaultTheme(prefersDark);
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
