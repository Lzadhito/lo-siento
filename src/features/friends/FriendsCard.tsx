import { createSignal, Match, Show, Switch } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { db } from "../../data/db";
import { syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { finishedWhat, whenLabel } from "../../domain/friends/feed";
import { HIGH_FIVE, homeCard, type HomeCard } from "../../domain/friends/highFive";
import { cheer, highFiveBack } from "./actions";
import { CheerButtons } from "./CheerButtons";
import { ClapCard } from "./ClapCard";
import * as copy from "./copy";
import { seenIds } from "./seen";

/** Home's one friends card (FB-049). Nothing to answer, no friends or signed out: no card. */
export function FriendsCard() {
  return <Show when={syncState().signedIn ? syncState().userId : null}>{(me) => <FriendsCardBody me={me()} />}</Show>;
}

type Data = { friends: FriendEntry[]; feed: FeedItem[]; cheers: Reaction[] };

/** Exported for tests. */
export function FriendsCardBody(props: { me: string; now?: () => Date }) {
  const now = () => props.now?.() ?? new Date();
  const data = useLiveQuery<Data>(async () => ({ friends: await db.friend_list.toArray(), feed: await db.friend_feed.toArray(), cheers: await db.reactions.toArray() }), { friends: [], feed: [], cheers: [] });
  const [seen, setSeen] = createSignal<readonly string[]>(seenIds(props.me));
  const [sentTo, setSentTo] = createSignal<string | null>(null);

  const friend = (id: string) => data().friends.find((f) => f.user_id === id);
  const nameOf = (id: string) => friend(id)?.display_name ?? copy.aFriend;
  const view = () =>
    homeCard({ feed: data().feed, cheers: data().cheers, me: props.me, friends: new Set(data().friends.filter((f) => f.status === "active").map((f) => f.user_id)), seen: seen() }, now());
  const as = <K extends HomeCard["kind"]>(kind: K) => {
    const c = view().card;
    return c?.kind === kind ? (c as Extract<HomeCard, { kind: K }>) : undefined;
  };
  const rest = () => (
    <Show when={view().more}>
      <a href="/friends" class="link self-center py-1 text-sm">
        {copy.seeRest}
      </a>
    </Show>
  );

  return (
    <Switch
      fallback={
        <Show when={sentTo()}>
          {(name) => (
            <p role="status" class="card bg-base-200 p-4 font-medium">
              {copy.sentHighFive(name())}
            </p>
          )}
        </Show>
      }
    >
      <Match when={as("clap")}>{(c) => <ClapCard me={props.me} claps={c().claps} nameOf={nameOf} onDone={(keys) => setSeen((s) => [...s, ...keys])} />}</Match>
      <Match when={as("back")}>
        {(c) => {
          const from = () => c().cheer.from_user;
          return (
            <div class="card gap-3 bg-base-200 p-4" aria-label={copy.title}>
              <span class="flex items-center gap-3">
                <Avatar name={nameOf(from())} avatar={friend(from())?.avatar} />
                <span class="min-w-0 font-bold">{copy.gotHighFive(nameOf(from()))}</span>
              </span>
              <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => void highFiveBack(props.me, c().cheer)}>
                <span aria-hidden="true">{HIGH_FIVE}</span> {copy.highFiveBack}
              </button>
              {rest()}
            </div>
          );
        }}
      </Match>
      <Match when={as("workout")}>
        {(c) => {
          const item = () => c().item;
          return (
            <div class="card gap-3 bg-base-200 p-4" aria-label={copy.title}>
              <span class="flex items-center gap-3">
                <Avatar name={item().display_name} avatar={friend(item().user_id)?.avatar} />
                <span class="flex min-w-0 flex-col">
                  <span class="font-bold">{copy.finished(item().display_name, finishedWhat(item()))}</span>
                  <span class="text-sm">{whenLabel(item().finished_at, now())}</span>
                </span>
              </span>
              <CheerButtons
                onCheer={(emoji) => {
                  setSentTo(item().display_name);
                  void cheer(props.me, item(), emoji);
                }}
              />
              {rest()}
            </div>
          );
        }}
      </Match>
    </Switch>
  );
}
