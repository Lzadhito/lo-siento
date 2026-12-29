import { create, list, update } from "../../data/repo";
import { syncNow, syncState } from "../../data/syncRunner";
import type { FeedItem, Poke, Reaction } from "../../data/types";
import { HIGH_FIVE } from "../../domain/friends/highFive";
import { askedToday, jakartaDay, type Answer, type QuestionKind } from "../../domain/friends/ask";

/** Sends it right away when there is signal, so a friend isn't left until the next time this app opens. */
function sent<T>(row: T): T {
  if (syncState().signedIn) void syncNow();
  return row;
}

/**
 * F42 actions that work offline: saved on the phone at once, sent right away or with the next sync (outbox).
 * The server still checks every one (friends, sharing on, once a day).
 */
export async function cheer(me: string, item: Pick<FeedItem, "user_id" | "session_id">, emoji: string): Promise<Reaction> {
  return sent(await create("reactions", { from_user: me, to_user: item.user_id, session_id: item.session_id, emoji }));
}

/** FB-049: the other hand, on the workout they high fived. */
export async function highFiveBack(me: string, got: Pick<Reaction, "from_user" | "session_id">): Promise<Reaction> {
  return sent(await create("reactions", { from_user: me, to_user: got.from_user, session_id: got.session_id, emoji: HIGH_FIVE }));
}

/** "Moving today?", or a poke. Returns null when this friend was already asked today. */
export async function ask(me: string, friend: string, kind: QuestionKind, now = new Date()): Promise<Poke | null> {
  if (askedToday(await list("pokes"), me, friend, now)) return null;
  return sent(await create("pokes", { from_user: me, to_user: friend, day: jakartaDay(now), kind, line_id: 0 }));
}

export async function answer(question: Pick<Poke, "id">, a: Answer): Promise<Poke> {
  return sent(await update("pokes", question.id, { answer: a }));
}
