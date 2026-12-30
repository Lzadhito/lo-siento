import { localDate, weekStart } from "../week/week";

// cp11 (first version): achievements only. No XP, no levels, no streaks (CLAUDE.md rule 3).
// Every achievement is "the nth time you did X". Doing things unlocks them; missing never locks or removes one.

/** Things a person does, each as a sorted list of when it happened (ISO times or YYYY-MM-DD). */
export type Events = {
  /** Finished sessions that count and logged classes (RULES.md "Complete week"), oldest first. */
  sessions: string[];
  /** Finished 30-minute (short) sessions that count. */
  shortSessions: string[];
  /** Monday of each complete week, oldest first. */
  completeWeeks: string[];
  /** One time per exercise: the first session where its load went up. */
  loadUps: string[];
  /** Jakarta days with at least one food log. */
  foodDays: string[];
  /** Monday of each week with food logged on all 7 days. */
  fullFoodWeeks: string[];
  /** FB-088: when the carrying quest was unlocked, at most one. */
  skillCarry?: string[];
};

export type EventKind = keyof Events;
export type Group = "training" | "weeks" | "food" | "skills";

export type Achievement = {
  id: string;
  group: Group;
  icon: string;
  title: string;
  /** What to do, in plain words. Shown on locked and unlocked cards alike. */
  how: string;
  kind: EventKind;
  /** Unlocks at the nth event of `kind`. */
  n: number;
};

const a = (id: string, group: Group, icon: string, title: string, how: string, kind: EventKind, n: number): Achievement => ({ id, group, icon, title, how, kind, n });

/** The list, in the order the screen shows it. Session and week counts match F21/F30 milestones. */
export const ACHIEVEMENTS: readonly Achievement[] = [
  a("first-session", "training", "🎉", "First workout", "Finish your first workout", "sessions", 1),
  a("sessions-5", "training", "🖐️", "High five", "Finish 5 workouts", "sessions", 5),
  a("sessions-10", "training", "🔟", "Ten in", "Finish 10 workouts", "sessions", 10),
  a("sessions-25", "training", "🏅", "Regular", "Finish 25 workouts", "sessions", 25),
  a("sessions-50", "training", "🏆", "Fifty strong", "Finish 50 workouts", "sessions", 50),
  a("short-session", "training", "⏱️", "Short still counts", "Finish a 30-minute session", "shortSessions", 1),
  a("first-load-up", "training", "📈", "Going up", "Your load goes up on any exercise", "loadUps", 1),
  a("load-ups-5", "training", "💪", "Stronger all round", "Load goes up on 5 different exercises", "loadUps", 5),
  a("weeks-1", "weeks", "⭐", "First full week", "Reach your workouts for one week", "completeWeeks", 1),
  a("weeks-4", "weeks", "🌱", "Four weeks", "Any 4 complete weeks", "completeWeeks", 4),
  a("weeks-8", "weeks", "🌿", "Eight weeks", "Any 8 complete weeks", "completeWeeks", 8),
  a("weeks-12", "weeks", "🌳", "Twelve weeks", "Any 12 complete weeks", "completeWeeks", 12),
  a("food-first", "food", "🍽️", "First meal logged", "Log something you ate", "foodDays", 1),
  a("food-days-10", "food", "🥗", "Ten days of food", "Log food on 10 different days", "foodDays", 10),
  a("food-week", "food", "🗓️", "Full food week", "Log food every day of one week", "fullFoodWeeks", 1),
  a("skill-carry", "skills", "🏰", "Carry my child upstairs", "Finish the carrying quest", "skillCarry", 1),
];

export type Status = Achievement & {
  /** When it unlocked (the nth event), or null while still ahead. */
  unlockedAt: string | null;
  /** Events so far, capped at n. */
  have: number;
};

export function statuses(events: Events, list: readonly Achievement[] = ACHIEVEMENTS): Status[] {
  return list.map((x) => {
    const done = events[x.kind] ?? [];
    return { ...x, unlockedAt: done[x.n - 1] ?? null, have: Math.min(done.length, x.n) };
  });
}

export const unlocked = (all: Status[]) => all.filter((s) => s.unlockedAt !== null);

/** Unlocked ones the person hasn't celebrated yet, oldest first. */
export const fresh = (all: Status[], seen: ReadonlySet<string>) =>
  unlocked(all)
    .filter((s) => !seen.has(s.id))
    .sort((x, y) => x.unlockedAt!.localeCompare(y.unlockedAt!));

/** The milestone a person's own reward (F22) uses, when this achievement matches one. */
export function rewardMilestone(x: Achievement): { type: "weeks" | "sessions"; value: number } | null {
  if (x.kind === "completeWeeks") return { type: "weeks", value: x.n };
  if (x.kind === "sessions") return { type: "sessions", value: x.n };
  return null;
}

// ---- Turning stored rows into events ----

type SessionIn = { id: string; finished_at: string; variant: "full" | "short" };
type SetIn = { session_id: string; exercise_id: string; weight_kg: number | null };

/**
 * One time per exercise: the first finished session whose top weight beats the previous session's.
 * Bodyweight (0) and empty weights don't count. `sessions` are the counted ones.
 */
export function loadUpTimes(sessions: SessionIn[], sets: SetIn[]): string[] {
  const order = [...sessions].sort((x, y) => x.finished_at.localeCompare(y.finished_at));
  const last = new Map<string, number>();
  const firstUp = new Map<string, string>();
  for (const s of order) {
    const top = new Map<string, number>();
    for (const x of sets) {
      if (x.session_id !== s.id || !x.weight_kg) continue;
      top.set(x.exercise_id, Math.max(top.get(x.exercise_id) ?? 0, x.weight_kg));
    }
    for (const [ex, kg] of top) {
      const before = last.get(ex);
      if (before !== undefined && kg > before && !firstUp.has(ex)) firstUp.set(ex, s.finished_at);
      last.set(ex, kg);
    }
  }
  return [...firstUp.values()].sort();
}

/** Distinct Jakarta days with food, and the weeks where all 7 days have some. */
export function foodEvents(eatenAt: string[]): { foodDays: string[]; fullFoodWeeks: string[] } {
  const days = [...new Set(eatenAt.map((t) => localDate(t)))].sort();
  const perWeek = new Map<string, number>();
  // Noon Jakarta keeps the day inside its own week.
  for (const d of days) {
    const w = weekStart(`${d}T05:00:00Z`);
    perWeek.set(w, (perWeek.get(w) ?? 0) + 1);
  }
  const fullFoodWeeks = [...perWeek].filter(([, n]) => n >= 7).map(([w]) => w).sort();
  return { foodDays: days, fullFoodWeeks };
}

export function buildEvents(o: { sessions: SessionIn[]; classTimes?: string[]; sets: SetIn[]; completeWeeks: string[]; foodEatenAt: string[]; skillCarry?: string[] }): Events {
  const sorted = [...o.sessions].sort((x, y) => x.finished_at.localeCompare(y.finished_at));
  return {
    // Classes and walks count as sessions, never for loads or short sessions (FB-026).
    sessions: [...sorted.map((s) => s.finished_at), ...(o.classTimes ?? [])].sort(),
    shortSessions: sorted.filter((s) => s.variant === "short").map((s) => s.finished_at),
    completeWeeks: [...o.completeWeeks].sort(),
    loadUps: loadUpTimes(sorted, o.sets),
    ...foodEvents(o.foodEatenAt),
    skillCarry: o.skillCarry ?? [],
  };
}
