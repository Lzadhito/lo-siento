/**
 * F42 feed shaping. Time order only: no counts per friend, no ranking, nothing about who hasn't trained
 * (CLAUDE.md rule 3).
 */
export const FEED_DAYS = 14;

/** Friends learn the kind of a class or walk, nothing else about it (FB-049). */
export type MoveKind = "class" | "walk" | "bike" | "elliptical";

/** FB-083: a muscle this workout made stronger. `group` is an id; the reader's phone knows the names.
 * `kg` and `reps` are missing on workouts saved before FB-106. */
export type LevelUp = { group: string; level: number; kg?: number; reps?: number };

export type FeedItem = {
  session_id: string;
  user_id: string;
  display_name: string;
  template: string;
  variant: string;
  finished_at: string;
  exercises: number;
  sets: number;
  /** Missing for gym sessions. */
  kind?: MoveKind;
  /** Only from friends who share their progress. */
  level_ups?: LevelUp[];
};

/** A friend's class or walk, as friend_moves() returns it. */
export type Move = Pick<FeedItem, "session_id" | "user_id" | "display_name" | "finished_at"> & { kind: MoveKind };

export const fromMove = (m: Move): FeedItem => ({ ...m, template: "", variant: "", exercises: 0, sets: 0 });

/** Newest first, inside the window, only from people who are still friends. */
export function shapeFeed(items: readonly FeedItem[], friendIds: ReadonlySet<string>, now: Date): FeedItem[] {
  const from = now.getTime() - FEED_DAYS * 24 * 60 * 60 * 1000;
  return items
    .filter((i) => friendIds.has(i.user_id) && Date.parse(i.finished_at) >= from)
    .sort((a, b) => b.finished_at.localeCompare(a.finished_at));
}

/** Soft time label: "just now", "2 h ago", "yesterday", "3 days ago". */
export function whenLabel(at: string, now: Date): string {
  const mins = Math.max(0, Math.round((now.getTime() - Date.parse(at)) / 60000));
  if (mins < 60) return "just now";
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours} h ago`;
  const days = Math.round(hours / 24);
  return days === 1 ? "yesterday" : `${days} days ago`;
}

const KIND_NAMES: Record<MoveKind, string> = { class: "Activity", walk: "Walk", bike: "Bike ride", elliptical: "Elliptical" };

/** "a workout", "a walk": the end of "Bo finished …". */
export const finishedWhat = (i: Pick<FeedItem, "kind">): string =>
  i.kind === "elliptical" ? "an elliptical ride" : i.kind === "class" ? "an activity" : i.kind ? `a ${KIND_NAMES[i.kind].toLowerCase()}` : "a workout";

/** The feed's second line: short enough for a slim card. */
export function shortLine(i: Pick<FeedItem, "template" | "sets" | "kind" | "finished_at">, now: Date): string {
  const when = whenLabel(i.finished_at, now);
  return i.kind ? when : `Session ${i.template} · ${i.sets} ${i.sets === 1 ? "set" : "sets"} · ${when}`;
}

/** One line per item: what they did, never how heavy. */
export function feedLine(i: Pick<FeedItem, "template" | "variant" | "exercises" | "sets" | "kind">): string {
  if (i.kind) return KIND_NAMES[i.kind];
  const session = `Session ${i.template}${i.variant === "short" ? " (30 min)" : ""}`;
  const ex = `${i.exercises} ${i.exercises === 1 ? "exercise" : "exercises"}`;
  const sets = `${i.sets} ${i.sets === 1 ? "set" : "sets"}`;
  return `${session} · ${ex} · ${sets}`;
}
