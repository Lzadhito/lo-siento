import { LOW_ENERGY_DAYS, LOW_ENERGY_DROP_SESSIONS, LOW_ENERGY_INTAKE_SHARE } from "../constants";
import { localDate } from "../week/week";

/** One finished session: per exercise, the weight used (null = bodyweight) and the best reps. */
export type SessionPerformance = Record<string, { weight: number | null; reps: number }>;

/** True when some exercise in `now` went down from its previous occurrence (lower weight, or same weight and fewer reps). */
function dropped(previous: SessionPerformance[], now: SessionPerformance): boolean {
  return Object.entries(now).some(([id, cur]) => {
    const prev = [...previous].reverse().find((p) => p[id])?.[id];
    if (!prev) return false;
    const w = cur.weight ?? 0;
    const pw = prev.weight ?? 0;
    return w < pw || (w === pw && cur.reps < prev.reps);
  });
}

/** RULES.md: load or reps drop 2 sessions in a row. Sessions oldest first. */
export function dropsInARow(sessions: SessionPerformance[]): boolean {
  if (sessions.length < LOW_ENERGY_DROP_SESSIONS + 1) return false;
  for (let k = 0; k < LOW_ENERGY_DROP_SESSIONS; k++) {
    const i = sessions.length - 1 - k;
    if (!dropped(sessions.slice(0, i), sessions[i]!)) return false;
  }
  return true;
}

export type LowEnergy = "eat_or_rest" | "ask" | null;

/**
 * RULES.md "Low-energy alarm". Drops 2 sessions in a row AND the average of logged kcal over the
 * last 3 days (not today) is under 80% of the allowance: suggest eating or resting. No food logged in
 * those days: just ask, no conclusion.
 */
export function lowEnergyAlarm(o: {
  sessions: SessionPerformance[];
  logs: { eaten_at: string; kcal: number | null }[];
  allowanceKcal: number;
  now: Date | string;
}): LowEnergy {
  if (!dropsInARow(o.sessions)) return null;
  const today = localDate(o.now);
  const days = Array.from({ length: LOW_ENERGY_DAYS }, (_, i) => localDate(new Date(new Date(`${today}T05:00:00Z`).getTime() - (i + 1) * 86_400_000)));
  const perDay = new Map<string, number>();
  for (const l of o.logs) {
    const d = localDate(l.eaten_at);
    if (days.includes(d) && l.kcal !== null) perDay.set(d, (perDay.get(d) ?? 0) + l.kcal);
  }
  if (perDay.size === 0) return "ask";
  const avg = [...perDay.values()].reduce((a, b) => a + b, 0) / perDay.size;
  return avg < LOW_ENERGY_INTAKE_SHARE * o.allowanceKcal ? "eat_or_rest" : null;
}
