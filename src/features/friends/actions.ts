import { create, list } from "../../data/repo";
import type { FeedItem, Poke, Reaction } from "../../data/types";
import { canPoke, jakartaDay, pickLine } from "../../domain/friends/poke";
import { POKE_LINES } from "./copy";

/**
 * F42 actions that work offline: saved on the phone at once, sent with the next sync (outbox).
 * The server still checks every one (friends, sharing on, once a day).
 */
export async function cheer(me: string, item: Pick<FeedItem, "user_id" | "session_id">, emoji: string): Promise<Reaction> {
  return create("reactions", { from_user: me, to_user: item.user_id, session_id: item.session_id, emoji });
}

/** Returns null when this friend was already poked today. */
export async function poke(me: string, friend: string, now = new Date()): Promise<Poke | null> {
  const mine = await list("pokes", (p) => p.from_user === me);
  if (!canPoke(mine, me, friend, now)) return null;
  const day = jakartaDay(now);
  return create("pokes", { from_user: me, to_user: friend, day, line_id: pickLine(friend, day, POKE_LINES.length) });
}
