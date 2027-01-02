// FB-090 (docs/RULES.md "Shields"): each finished workout of a shield's kind paints one part; when every part is painted
// the shield is finished and the next one starts. Worked out from finished sessions, never stored.

export type ShieldPart = { ids: readonly string[] };
export type ShieldWorkout = { id: string; finished_at: string; focus: string; sets: number };

export type FinishedShield = {
  /** When it was finished. */
  at: string;
  from: string;
  /** The workouts in it, repeats included. */
  workouts: number;
  sets: number;
  /** The workout that painted the last part. */
  sessionId: string;
};

export type Painting = {
  /** The open shield, one flag per part. */
  painted: boolean[];
  finished: FinishedShield[];
  /** The part each workout painted; a workout that painted nothing is not in it. */
  paintedBy: Map<string, number>;
};

export function paint(parts: readonly ShieldPart[], all: readonly ShieldWorkout[]): Painting {
  const out: Painting = { painted: parts.map(() => false), finished: [], paintedBy: new Map() };
  let open: ShieldWorkout[] = [];
  for (const w of [...all].sort((a, b) => a.finished_at.localeCompare(b.finished_at))) {
    if (!parts.some((p) => p.ids.includes(w.focus))) continue;
    open.push(w);
    const at = parts.findIndex((p, i) => !out.painted[i] && p.ids.includes(w.focus));
    if (at < 0) continue;
    out.painted[at] = true;
    out.paintedBy.set(w.id, at);
    if (!out.painted.every(Boolean)) continue;
    out.finished.push({ at: w.finished_at, from: open[0]!.finished_at, workouts: open.length, sets: open.reduce((n, x) => n + x.sets, 0), sessionId: w.id });
    out.painted = parts.map(() => false);
    open = [];
  }
  return out;
}

export const EMBLEMS = ["tower", "oak", "horse", "sun", "wheel", "eagle", "lion", "dragon"] as const;
export type Emblem = (typeof EMBLEMS)[number];

/** Shield number n (from 1): its emblem, and a gold rim once all eight have come round. */
export const emblemOf = (n: number): { emblem: Emblem; rim: boolean } => ({ emblem: EMBLEMS[(n - 1) % EMBLEMS.length]!, rim: n > EMBLEMS.length });
