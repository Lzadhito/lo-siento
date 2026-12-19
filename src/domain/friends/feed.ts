/**
 * F42 feed shaping. Time order only: no counts per friend, no ranking, nothing about who hasn't trained
 * (CLAUDE.md rule 3).
 */
export const FEED_DAYS = 14;

export type FeedItem = {
  session_id: string;
  user_id: string;
  display_name: string;
  template: string;
  variant: string;
  finished_at: string;
  exercises: number;
  sets: number;
};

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

/** One line per item: what they did, never how heavy. */
export function feedLine(i: Pick<FeedItem, "template" | "variant" | "exercises" | "sets">): string {
  const session = `Session ${i.template}${i.variant === "short" ? " (30 min)" : ""}`;
  const ex = `${i.exercises} ${i.exercises === 1 ? "exercise" : "exercises"}`;
  const sets = `${i.sets} ${i.sets === 1 ? "set" : "sets"}`;
  return `${session} · ${ex} · ${sets}`;
}
