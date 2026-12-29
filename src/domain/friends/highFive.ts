/**
 * FB-049 high fives: a ✋ on a friend's workout, and a ✋ back. Two hands on the same workout make a clap.
 * Never counts per friend, ranks, or says who hasn't answered (CLAUDE.md rule 3).
 */
import { newAnswers, toMe, type Ask } from "./ask";
import { invitesToMe, newInviteAnswers, type TrainInvite } from "./invite";
import { newResults, racesToAnswer, type Race } from "./race";
import { shapeFeed, type FeedItem } from "./feed";

export const HIGH_FIVE = "✋";
/** Home and the clap only look back this far, so nothing old jumps in on a new phone. Product picks. */
export const HOME_FEED_DAYS = 2;
export const CLAP_DAYS = 3;
export const ANSWER_DAYS = 7;

export type Cheer = { id: string; from_user: string; to_user: string; session_id: string; emoji: string; created_at: string; deleted_at?: string | null };

const DAY = 24 * 60 * 60 * 1000;
const since = (at: string, days: number, now: Date) => Date.parse(at) >= now.getTime() - days * DAY;
const isHand = (r: Cheer) => !r.deleted_at && r.emoji === HIGH_FIVE;
const newestFirst = (a: Cheer, b: Cheer) => b.created_at.localeCompare(a.created_at);

/** The other hand: the one `r`'s receiver sent back on the same workout. */
const otherHand = (r: Cheer, all: readonly Cheer[]) => all.find((x) => isHand(x) && x.from_user === r.to_user && x.to_user === r.from_user && x.session_id === r.session_id);

/** One per friend and workout: two phones can both send a hand. */
function onePerWorkout(list: Cheer[]): Cheer[] {
  const seen = new Set<string>();
  return list.filter((r) => {
    const key = `${r.from_user}/${r.to_user}/${r.session_id}`;
    return seen.has(key) ? false : (seen.add(key), true);
  });
}

/** High fives from friends that wait for my hand, newest first. */
export function toAnswer(all: readonly Cheer[], me: string, friends: ReadonlySet<string>, now: Date): Cheer[] {
  return onePerWorkout(all.filter((r) => isHand(r) && r.to_user === me && friends.has(r.from_user) && since(r.created_at, ANSWER_DAYS, now) && !otherHand(r, all)).sort(newestFirst));
}

/** `key` is the later hand's id, so it is the same on both phones. */
export type Clap = { key: string; friend: string };

/** Workouts where both hands are in, that this phone hasn't celebrated yet. */
export function newClaps(all: readonly Cheer[], me: string, friends: ReadonlySet<string>, seen: readonly string[], now: Date): Clap[] {
  const out: Clap[] = [];
  for (const mine of onePerWorkout(all.filter((r) => isHand(r) && r.from_user === me && friends.has(r.to_user)).sort(newestFirst))) {
    const theirs = otherHand(mine, all);
    if (!theirs) continue;
    const last = newestFirst(mine, theirs) <= 0 ? mine : theirs;
    if (since(last.created_at, CLAP_DAYS, now) && !seen.includes(last.id)) out.push({ key: last.id, friend: mine.to_user });
  }
  return out;
}

export type HomeCard = { kind: "clap"; claps: Clap[] } | { kind: "question"; ask: Ask } | { kind: "answer"; ask: Ask } | { kind: "invite"; invite: TrainInvite } | { kind: "inviteAnswer"; invite: TrainInvite } | { kind: "race"; race: Race } | { kind: "raceDone"; race: Race } | { kind: "back"; cheer: Cheer } | { kind: "workout"; item: FeedItem };

/** The one friends card on Home: a clap first, then today's questions and answers, else the newest thing I can answer, else nothing. */
export function homeCard(d: { feed: readonly FeedItem[]; cheers: readonly Cheer[]; asks: readonly Ask[]; invites?: readonly TrainInvite[]; races?: readonly Race[]; me: string; friends: ReadonlySet<string>; seen: readonly string[] }, now: Date): { card: HomeCard | null; more: boolean } {
  const claps = newClaps(d.cheers, d.me, d.friends, d.seen, now);
  const cheered = new Set(d.cheers.filter((r) => !r.deleted_at && r.from_user === d.me).map((r) => r.session_id));
  const open = [
    ...toAnswer(d.cheers, d.me, d.friends, now).map((cheer) => ({ at: cheer.created_at, card: { kind: "back", cheer } as HomeCard })),
    ...shapeFeed(d.feed, d.friends, now)
      .filter((i) => since(i.finished_at, HOME_FEED_DAYS, now) && !cheered.has(i.session_id))
      .map((item) => ({ at: item.finished_at, card: { kind: "workout", item } as HomeCard })),
  ].sort((a, b) => Date.parse(b.at) - Date.parse(a.at));
  const cards: HomeCard[] = [
    ...(claps.length ? [{ kind: "clap", claps } as const] : []),
    ...toMe(d.asks, d.me, d.friends, now).map((ask) => ({ kind: "question", ask }) as const),
    ...invitesToMe(d.invites ?? [], d.friends, now).map((invite) => ({ kind: "invite", invite }) as const),
    ...racesToAnswer(d.races ?? [], d.friends).map((race) => ({ kind: "race", race }) as const),
    ...newResults(d.races ?? [], d.friends, d.seen).map((race) => ({ kind: "raceDone", race }) as const),
    ...newInviteAnswers(d.invites ?? [], d.friends, d.seen, now).map((invite) => ({ kind: "inviteAnswer", invite }) as const),
    ...newAnswers(d.asks, d.me, d.friends, d.seen, now).map((ask) => ({ kind: "answer", ask }) as const),
    ...open.map((o) => o.card),
  ];
  return { card: cards[0] ?? null, more: cards.length > 1 };
}

/** "Bo", "Bo and Cy", "Bo, Cy and Di". */
export function nameList(names: readonly string[]): string {
  const unique = [...new Set(names)];
  return unique.length < 2 ? (unique[0] ?? "") : `${unique.slice(0, -1).join(", ")} and ${unique.at(-1)}`;
}
