import type { Accessor } from "solid-js";
import { db } from "../../data/db";
import { syncState } from "../../data/syncRunner";
import type { FriendEntry, Poke, Reaction, Race, TrainInvite } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { toMe } from "../../domain/friends/ask";
import { invitesToMe } from "../../domain/friends/invite";
import { raceKey, racesToAnswer } from "../../domain/friends/race";
import { toAnswer } from "../../domain/friends/highFive";
import { seenIds } from "./seen";

/** Friend requests, questions, invites, races and high fives that wait for my answer. */
export function waitingIds(friends: readonly FriendEntry[], reactions: readonly Reaction[], asks: readonly Poke[], me: string, now: Date, invites: readonly TrainInvite[] = [], races: readonly Race[] = []): string[] {
  const active = new Set(friends.filter((f) => f.status === "active").map((f) => f.user_id));
  return [...friends.filter((f) => f.status === "pending").map((f) => f.friendship_id), ...toMe(asks, me, active, now).map((a) => a.id), ...invitesToMe(invites, active, now).map((i) => i.id), ...racesToAnswer(races, active).map(raceKey), ...toAnswer(reactions, me, active, now).map((r) => r.id)];
}

/** True while something waits that the Friends page hasn't been opened on yet. Reads the phone only, so it works offline. */
export function useFriendsWaiting(): Accessor<boolean> {
  const data = useLiveQuery(async () => ({ friends: await db.friend_list.toArray(), reactions: await db.reactions.toArray(), asks: await db.pokes.toArray(), invites: await db.train_invites.toArray(), races: await db.races.toArray() }), { friends: [] as FriendEntry[], reactions: [] as Reaction[], asks: [] as Poke[], invites: [] as TrainInvite[], races: [] as Race[] });
  return () => {
    const me = syncState().userId;
    if (!me) return false;
    const seen = new Set(seenIds(me));
    return waitingIds(data().friends, data().reactions, data().asks, me, new Date(), data().invites, data().races).some((id) => !seen.has(id));
  };
}
