export type WeakSource = { trained: string[]; weak: string[] };

/** FB-015: a muscle is weak if the latest finished session that trained it (oldest first here) marked it. */
export function weakNow(sessions: readonly WeakSource[]): string[] {
  const state = new Map<string, boolean>();
  for (const s of sessions) for (const p of s.trained) state.set(p, s.weak.includes(p));
  return [...state].filter(([, weak]) => weak).map(([p]) => p);
}

const LEG_AREA = ["squat", "knee_flexion", "calf_raise", "hip_abduction", "hip_adduction", "toe_raise", "hinge"];

/**
 * The weak muscles that get extra work today (RULES.md "Weak muscles"). Safety comes first: nothing extra on a low
 * energy, very sore, sore back or short day, and nothing extra for the legs while the knee hurts.
 */
export function pushToday(weak: readonly string[], day: { reduced: boolean; back: boolean; short: boolean; knee: boolean }): string[] {
  if (day.reduced || day.back || day.short) return [];
  return weak.filter((p) => !(day.knee && LEG_AREA.includes(p)));
}
