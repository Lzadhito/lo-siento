/**
 * FB-083: a race between two friends, first to a number of workouts both agree on. The server counts (my_races), one
 * workout a day; this only sorts and draws. Product picks.
 */
export const MIN_GOAL = 2;
export const MAX_GOAL = 30;
export const FIRST_GOAL = 5;

/** As my_races() returns it. `my_turn`: a goal waits for my yes. `started_on` null: not agreed yet. */
export type Race = {
  id: string; user_id: string; goal: number; my_turn: boolean; started_on: string | null;
  mine: number; theirs: number; finished_on: string | null; result: "me" | "them" | "both" | null;
};

export const stepGoal = (goal: number, by: number) => Math.min(MAX_GOAL, Math.max(MIN_GOAL, goal + by));

const of = (all: readonly Race[], friends: ReadonlySet<string>) => all.filter((r) => friends.has(r.user_id));
export const racesToAnswer = (all: readonly Race[], friends: ReadonlySet<string>) => of(all, friends).filter((r) => r.my_turn);
export const racesWaiting = (all: readonly Race[], friends: ReadonlySet<string>) => of(all, friends).filter((r) => !r.my_turn && !r.started_on);
/** The ones that run first, then the finished ones. */
export const racesOn = (all: readonly Race[], friends: ReadonlySet<string>) => of(all, friends).filter((r) => r.started_on).sort((a, b) => Number(!!a.result) - Number(!!b.result));
/** Friends I can ask: one race per pair at a time. */
export const canRace = <F extends { user_id: string }>(friends: readonly F[], all: readonly Race[]): F[] => friends.filter((f) => !all.some((r) => r.user_id === f.user_id && !r.result));

/** With the goal, so another suggestion counts as new. */
export const raceKey = (r: Race) => `race:${r.id}:${r.result ? "done" : r.goal}`;
export const newResults = (all: readonly Race[], friends: ReadonlySet<string>, seen: readonly string[]) => racesOn(all, friends).filter((r) => r.result && !seen.includes(raceKey(r)));

type Point = readonly [number, number];
const curve = (a: Point, c: Point, b: Point): Point[] =>
  Array.from({ length: 8 }, (_, i) => {
    const t = (i + 1) / 8;
    const at = (k: 0 | 1) => (1 - t) ** 2 * a[k] + 2 * t * (1 - t) * c[k] + t ** 2 * b[k];
    return [at(0), at(1)] as const;
  });
/** The middle of the road in RaceRoad, from its start to the castle's door. */
export const ROAD: Point[] = [
  [40, 222], [280, 222], ...curve([280, 222], [330, 222], [318, 180]), ...curve([318, 180], [310, 158], [250, 158]),
  [120, 158], ...curve([120, 158], [60, 156], [62, 128]), ...curve([62, 128], [66, 104], [130, 104]), [215, 104],
];

/** Where a racer stands, 0 (start) to 1 (castle). */
export function onRoad(share: number): Point {
  const parts = ROAD.slice(1).map((p, i) => ({ from: ROAD[i]!, to: p, length: Math.hypot(p[0] - ROAD[i]![0], p[1] - ROAD[i]![1]) }));
  let left = Math.min(1, Math.max(0, share)) * parts.reduce((s, p) => s + p.length, 0);
  for (const p of parts) {
    if (left <= p.length) {
      const t = left / p.length;
      return [p.from[0] + (p.to[0] - p.from[0]) * t, p.from[1] + (p.to[1] - p.from[1]) * t];
    }
    left -= p.length;
  }
  return ROAD.at(-1)!;
}
