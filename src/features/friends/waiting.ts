import type { Accessor } from "solid-js";
import { db } from "../../data/db";
import { syncState } from "../../data/syncRunner";
import type { FriendEntry, Poke, Race, TrainInvite } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { toMe } from "../../domain/friends/ask";
import { invitesToMe } from "../../domain/friends/invite";
import { racesToAnswer } from "../../domain/friends/race";

/**
 * The Friends tabs where something needs my answer: a question or poke, an invite to train, a race ask, a follow request.
 * Feed updates and high fives never count. It stays until answered, or until the ask runs out.
 */
export function waitingTabs(friends: readonly FriendEntry[], asks: readonly Poke[], invites: readonly TrainInvite[], races: readonly Race[], me: string, now: Date) {
  const active = new Set(friends.filter((f) => f.status === "active").map((f) => f.user_id));
  return {
    feed: toMe(asks, me, active, now).length > 0 || invitesToMe(invites, active, now).length > 0,
    race: racesToAnswer(races, active).length > 0,
    people: friends.some((f) => f.status === "pending"),
  };
}

/** True while something needs my answer. Reads the phone only, so it works offline. */
export function useFriendsWaiting(): Accessor<boolean> {
  const data = useLiveQuery(async () => ({ friends: await db.friend_list.toArray(), asks: await db.pokes.toArray(), invites: await db.train_invites.toArray(), races: await db.races.toArray() }), { friends: [] as FriendEntry[], asks: [] as Poke[], invites: [] as TrainInvite[], races: [] as Race[] });
  return () => {
    const me = syncState().userId;
    if (!me) return false;
    return Object.values(waitingTabs(data().friends, data().asks, data().invites, data().races, me, new Date())).includes(true);
  };
}
