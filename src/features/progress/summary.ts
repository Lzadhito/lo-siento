import type { BodyMetric, FoodLog, GymMachine, PainCheck, Swap, WorkoutSession } from "../../data/types";
import { weeklyAverages } from "../../domain/body/trend";
import { isHeavySoreness } from "../../domain/safety/safety";
import { localDate, weekStart } from "../../domain/week/week";

export type Summary = {
  completeWeeks: number;
  sessionsFinished: number;
  sessionsStarted: number;
  latestWeight: number | null;
  latestWaist: number | null;
  foodDaysPerWeek: number | null;
  freeTextShare: number | null;
  aiCorrectedShare: number | null;
  swapReasons: Record<string, number>;
  machinesFound: number;
  backOrKneeComplaints: number;
  heavySoreness: number;
};

const share = (part: number, whole: number) => (whole === 0 ? null : Math.round((part / whole) * 100));

/** PRD_DETAIL "Metrics": own data only. */
export function summarize(o: {
  completeWeeks: number;
  sessions: WorkoutSession[];
  logs: FoodLog[];
  metrics: BodyMetric[];
  swaps: Swap[];
  machines: GymMachine[];
  pains: PainCheck[];
}): Summary {
  const weeks = weeklyAverages(o.metrics);
  const lastWeight = [...weeks].reverse().find((w) => w.weight_kg !== null)?.weight_kg ?? null;
  const lastWaist = [...weeks].reverse().find((w) => w.waist_cm !== null)?.waist_cm ?? null;
  const days = new Set(o.logs.map((l) => localDate(l.eaten_at)));
  const foodWeeks = new Set([...days].map((d) => weekStart(`${d}T05:00:00Z`)));
  const ai = o.logs.filter((l) => l.source === "ai");
  const reasons: Record<string, number> = {};
  for (const s of o.swaps) reasons[s.reason] = (reasons[s.reason] ?? 0) + 1;
  return {
    completeWeeks: o.completeWeeks,
    sessionsFinished: o.sessions.filter((s) => s.finished_at !== null).length,
    sessionsStarted: o.sessions.length,
    latestWeight: lastWeight,
    latestWaist: lastWaist,
    foodDaysPerWeek: foodWeeks.size === 0 ? null : Math.round((days.size / foodWeeks.size) * 10) / 10,
    freeTextShare: share(o.logs.filter((l) => l.source === "manual" || l.source === "ai").length, o.logs.length),
    aiCorrectedShare: share(ai.filter((l) => l.corrected).length, ai.length),
    swapReasons: reasons,
    machinesFound: o.machines.filter((m) => m.status === "found").length,
    backOrKneeComplaints: o.pains.filter((p) => (p.area === "back" || p.area === "knee") && (p.score > 0 || p.sharp || p.swelling || p.unstable)).length,
    heavySoreness: o.sessions.filter((s) => isHeavySoreness(s.soreness)).length,
  };
}

/** Baseline comparison in words: first answer vs latest, 1-5 where higher is easier. */
export function compare(first: number, latest: number): "easier" | "harder" | "same" {
  return latest > first ? "easier" : latest < first ? "harder" : "same";
}
