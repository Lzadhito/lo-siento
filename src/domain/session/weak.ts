import type { FocusId } from "../../content/focus-sessions";

export type WeakSource = { trained: string[]; weak: string[] };

/** FB-015: a muscle is weak if the latest finished session that trained it (oldest first here) marked it. */
export function weakNow(sessions: readonly WeakSource[]): string[] {
  const state = new Map<string, boolean>();
  for (const s of sessions) for (const p of s.trained) state.set(p, s.weak.includes(p));
  return [...state].filter(([, weak]) => weak).map(([p]) => p);
}

const FOCUS_FOR: Record<string, FocusId> = {
  squat: "legs",
  hinge: "legs",
  knee_flexion: "legs",
  horizontal_push: "chest",
  vertical_push: "upper",
  vertical_pull: "upper",
  horizontal_pull: "upper",
  carry: "core",
};

/** The focus session offered for the weak muscles: the first one that fits today, or null. */
export function suggestFocus(weak: readonly string[], fits: (id: FocusId) => boolean): { pattern: string; focus: FocusId } | null {
  for (const pattern of weak) {
    const focus = FOCUS_FOR[pattern];
    if (focus && fits(focus)) return { pattern, focus };
  }
  return null;
}
