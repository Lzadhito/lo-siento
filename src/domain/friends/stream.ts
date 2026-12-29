import { askedToday, jakartaDay, type Ask, type TogetherDay } from "./ask";
import { shapeFeed, type FeedItem } from "./feed";

/**
 * FB-083: what the feed shows, in order: friends' workouts, days we both trained, and friends who have been quiet.
 * Time order only, no counts and no ranking. The server decides who counts as quiet (friend_quiet). Product picks.
 */
export const MAX_QUIET = 3;
/** After my poke the same friend isn't offered again for this many days. */
export const POKE_PAUSE_DAYS = 3;
const DAY_MS = 24 * 60 * 60 * 1000;

type Friend = { user_id: string; status: string; quiet_since?: string | null };
export type QuietFriend = { kind: "quiet"; user: string; days: number; /** What I sent them today. */ sent?: Ask };
export type FeedEntry = { kind: "workout"; item: FeedItem } | { kind: "together"; day: string; users: string[] } | QuietFriend;

const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / DAY_MS);

/** Friends to poke, the most recent first. Poked today stays, so the tap shows; poked just before today is left alone. */
export function quietFriends(friends: readonly Friend[], feed: readonly FeedItem[], asks: readonly Ask[], me: string, now: Date): QuietFriend[] {
  const today = jakartaDay(now);
  return friends
    .filter((f) => f.status === "active" && !!f.quiet_since)
    // This phone may already know about something newer.
    .filter((f) => !feed.some((i) => i.user_id === f.user_id && jakartaDay(i.finished_at) > f.quiet_since!))
    .map((f): QuietFriend => {
      const sent = askedToday(asks, me, f.user_id, now);
      return { kind: "quiet", user: f.user_id, days: daysBetween(f.quiet_since!, today), ...(sent ? { sent } : {}) };
    })
    .filter((q) => q.sent || !asks.some((a) => !a.deleted_at && a.kind === "poke" && a.from_user === me && a.to_user === q.user && daysBetween(a.day, today) < POKE_PAUSE_DAYS))
    .sort((a, b) => a.days - b.days)
    .slice(0, MAX_QUIET);
}

export function feedEntries(d: { friends: readonly Friend[]; feed: readonly FeedItem[]; together: readonly TogetherDay[]; asks: readonly Ask[]; me: string }, now: Date): FeedEntry[] {
  const active = new Set(d.friends.filter((f) => f.status === "active").map((f) => f.user_id));
  const items = shapeFeed(d.feed, active, now);
  const shared = d.together.filter((t) => active.has(t.user_id));
  const days = [...new Set(shared.map((t) => t.day))];
  const timed: { at: number; entry: FeedEntry }[] = [
    ...items.map((item) => ({ at: Date.parse(item.finished_at), entry: { kind: "workout", item } as FeedEntry })),
    // A shared day sits above that day's workouts.
    ...days.map((day) => ({ at: Date.parse(`${day}T23:59:59+07:00`), entry: { kind: "together", day, users: shared.filter((t) => t.day === day).map((t) => t.user_id) } as FeedEntry })),
  ];
  const entries = timed.sort((a, b) => b.at - a.at).map((t) => t.entry);
  // After the first card, so the feed never opens on someone being away.
  entries.splice(1, 0, ...quietFriends(d.friends, items, d.asks, d.me, now));
  return entries;
}
