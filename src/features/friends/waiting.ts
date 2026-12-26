import type { Accessor } from "solid-js";
import { db } from "../../data/db";
import { syncState } from "../../data/syncRunner";
import type { FriendEntry, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { toAnswer } from "../../domain/friends/highFive";
import { seenIds } from "./seen";

/** Friend requests and high fives that wait for my answer. */
export function waitingIds(friends: readonly FriendEntry[], reactions: readonly Reaction[], me: string, now: Date): string[] {
  const active = new Set(friends.filter((f) => f.status === "active").map((f) => f.user_id));
  return [...friends.filter((f) => f.status === "pending").map((f) => f.friendship_id), ...toAnswer(reactions, me, active, now).map((r) => r.id)];
}

/** True while something waits that the Friends page hasn't been opened on yet. Reads the phone only, so it works offline. */
export function useFriendsWaiting(): Accessor<boolean> {
  const data = useLiveQuery(async () => ({ friends: await db.friend_list.toArray(), reactions: await db.reactions.toArray() }), { friends: [] as FriendEntry[], reactions: [] as Reaction[] });
  return () => {
    const me = syncState().userId;
    if (!me) return false;
    const seen = new Set(seenIds(me));
    return waitingIds(data().friends, data().reactions, me, new Date()).some((id) => !seen.has(id));
  };
}
