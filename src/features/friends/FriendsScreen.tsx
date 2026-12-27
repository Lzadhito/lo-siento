import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { db } from "../../data/db";
import { findPeople, friendAction, supabase, type FriendAction } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, Person, Poke, Profile, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { feedLine, shapeFeed, whenLabel } from "../../domain/friends/feed";
import { HIGH_FIVE, newClaps, toAnswer } from "../../domain/friends/highFive";
import { answerKey, newAnswers, toMe } from "../../domain/friends/ask";
import { useProfile } from "../profile/profileStore";
import { answer, cheer, highFiveBack } from "./actions";
import { PeopleTab } from "./PeopleTab";
import * as copy from "./copy";
import { Avatar } from "../../app/Avatar";
import { ClapCard } from "./ClapCard";
import { CheerButtons } from "./CheerButtons";
import { QuestionCard } from "./QuestionCard";
import { markSeen, seenIds } from "./seen";
import { waitingIds } from "./waiting";

/** F42 friends: a circle like Hevy. Everyone has their own account; this page reads only the phone's caches. */
export function FriendsScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const people = () => new URLSearchParams(location.search).get("tab") === "people";
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">{copy.title}</h1>
      <Show when={supabase} fallback={<p>{copy.notConfigured}</p>}>
        <Show
          when={syncState().signedIn && syncState().userId}
          fallback={
            <div class="card bg-base-200 p-4">
              <p>{copy.needsAccount}</p>
              <a href="/settings" class="btn btn-primary mt-3">
                Go to Settings
              </a>
            </div>
          }
        >
          {(me) => (
            <Show when={profile()}>
              {(p) => <FriendsBody me={me()} profile={p()} people={people()} find={(q) => findPeople(supabase!, q)} act={(a) => friendAction(supabase!, a).then(async (ok) => (ok && (await syncNow()), ok))} />}
            </Show>
          )}
        </Show>
      </Show>
    </section>
  );
}

type Data = { friends: FriendEntry[]; feed: FeedItem[]; pokes: Poke[]; reactions: Reaction[] };

type BodyProps = {
  me: string;
  profile: Profile;
  /** The People tab (?tab=people). Otherwise Activity: what friends did, and what waits for my tap. */
  people: boolean;
  act: (a: FriendAction) => Promise<boolean>;
  find: (query: string) => Promise<Person[]>;
  now?: () => Date;
};

/** The signed-in page. Exported for tests: `act` and `find` need signal. */
export function FriendsBody(props: BodyProps) {
  const now = () => props.now?.() ?? new Date();
  const data = useLiveQuery<Data>(
    async () => ({
      friends: await db.friend_list.toArray(),
      feed: await db.friend_feed.toArray(),
      pokes: (await db.pokes.toArray()).filter((p) => p.deleted_at === null),
      reactions: (await db.reactions.toArray()).filter((r) => r.deleted_at === null),
    }),
    { friends: [], feed: [], pokes: [], reactions: [] },
  );
  const [online, setOnline] = createSignal(navigator.onLine);
  const on = () => setOnline(true);
  const off = () => setOnline(false);
  window.addEventListener("online", on);
  window.addEventListener("offline", off);
  onCleanup(() => {
    window.removeEventListener("online", on);
    window.removeEventListener("offline", off);
  });
  const [note, setNote] = createSignal<string | null>(null);

  const active = () => data().friends.filter((f) => f.status === "active");
  const requests = () => data().friends.filter((f) => f.status === "pending");
  const names = () => new Map(data().friends.map((f) => [f.user_id, f.display_name]));
  const avatars = () => new Map(data().friends.map((f) => [f.user_id, f.avatar]));
  const feed = () => shapeFeed(data().feed, activeIds(), now());
  const myCheer = (sessionId: string) => data().reactions.find((r) => r.from_user === props.me && r.session_id === sessionId)?.emoji;
  const activeIds = () => new Set(active().map((f) => f.user_id));
  const nameOf = (id: string) => names().get(id) ?? copy.aFriend;
  const hands = () => toAnswer(data().reactions, props.me, activeIds(), now());
  const cheersForMe = () =>
    data()
      .reactions.filter((r) => r.to_user === props.me && r.emoji !== HIGH_FIVE && activeIds().has(r.from_user))
      .sort((a, b) => b.created_at.localeCompare(a.created_at))
      .slice(0, 10);
  const [seen, setSeen] = createSignal<readonly string[]>(seenIds(props.me));
  const claps = () => newClaps(data().reactions, props.me, activeIds(), seen(), now());
  // Opening a tab takes what it shows off the dot, and answers shown here don't need Home's card any more.
  createEffect(
    () => {
      const requested = new Set(requests().map((f) => f.friendship_id));
      const waiting = waitingIds(data().friends, data().reactions, data().pokes, props.me, now()).filter((id) => requested.has(id) === props.people);
      return props.people ? [...waiting, ...newAnswers(data().pokes, props.me, activeIds(), [], now()).map(answerKey)] : waiting;
    },
    (ids) => markSeen(props.me, ids),
  );
  const questions = () => toMe(data().pokes, props.me, activeIds(), now());
  async function run(a: FriendAction): Promise<boolean> {
    const ok = online() && (await props.act(a));
    setNote(ok ? null : copy.needsSignal);
    return ok;
  }
  const tab = (href: string, on: () => boolean, label: string, dot: () => boolean) => (
    <a href={href} class={`tab flex-1 ${on() ? "tab-active" : ""}`} aria-current={on() ? "page" : undefined}>
      {label}
      <Show when={dot()}>
        <span class="status status-lg status-secondary ml-2" role="img" aria-label={copy.requestsTitle} />
      </Show>
    </a>
  );

  return (
    <div class="flex flex-col gap-4">
      <nav class="tabs tabs-box main-tabs w-full" aria-label={copy.title}>
        {tab("/friends", () => !props.people, copy.activityTab, () => false)}
        {tab("/friends?tab=people", () => props.people, copy.peopleTab, () => !props.people && requests().length > 0)}
      </nav>

      <Show when={note()}>
        <p role="status" class="text-sm">
          {note()}
        </p>
      </Show>

      <Show
        when={!props.people}
        fallback={<PeopleTab me={props.me} friends={data().friends} pokes={data().pokes} online={online()} now={now} run={run} find={props.find} />}
      >
          <For each={questions()}>
            {(q) => (
              <QuestionCard
                name={nameOf(q.from_user)}
                avatar={avatars().get(q.from_user)}
                question={copy.question(q.kind)}
                onAnswer={(a) => {
                  setNote(copy.youTold(nameOf(q.from_user), copy.ANSWER_LABELS[a]));
                  void answer(q, a);
                }}
              />
            )}
          </For>

          <Show when={claps().length > 0}>
            <ClapCard me={props.me} claps={claps()} nameOf={nameOf} onDone={(keys) => setSeen((s) => [...s, ...keys])} />
          </Show>

          <Show when={hands().length > 0}>
            <div class="card bg-base-200 p-4" aria-label={copy.highFivesTitle}>
              <h2 class="font-bold">{copy.highFivesTitle}</h2>
              <ul class="mt-2 flex flex-col gap-3">
                <For each={hands()}>
                  {(r) => (
                    <li class="flex items-center justify-between gap-2">
                      <span class="flex min-w-0 items-center gap-3">
                        <Avatar name={nameOf(r.from_user)} avatar={avatars().get(r.from_user)} />
                        <span class="min-w-0 font-medium">{nameOf(r.from_user)}</span>
                      </span>
                      <button type="button" class="btn btn-primary" aria-label={`${copy.highFiveBack} ${nameOf(r.from_user)}`} onClick={() => void highFiveBack(props.me, r)}>
                        <span aria-hidden="true">{HIGH_FIVE}</span> {copy.highFiveBack}
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          </Show>

          <Show when={cheersForMe().length > 0}>
            <p aria-label={copy.cheersTitle} role="group" class="flex flex-wrap items-center gap-x-3 gap-y-1 px-1 text-sm">
              <span class="font-bold">{copy.cheersTitle}</span>
              <For each={cheersForMe()}>
                {(c) => (
                  <span>
                    <span class="text-lg">{c.emoji}</span> {nameOf(c.from_user)}
                  </span>
                )}
              </For>
            </p>
          </Show>

          <div class="card bg-base-200 p-4" aria-label={copy.feedTitle}>
            <h2 class="font-bold">{copy.feedTitle}</h2>
            <Show when={feed().length > 0} fallback={
                  <Show
                    when={active().length > 0}
                    fallback={
                      <>
                        <p class="mt-1 text-sm">{copy.friendsEmpty}</p>
                        <a href="/friends?tab=people" class="btn btn-primary mt-3">
                          {copy.findFriends}
                        </a>
                      </>
                    }
                  >
                    <p class="mt-1 text-sm">{copy.feedEmpty}</p>
                  </Show>
                }>
              <ul class="mt-2 flex flex-col gap-3">
                <For each={feed()}>
                  {(item) => (
                    <li class="flex flex-col gap-2">
                      <span class="flex items-center gap-3">
                        <Avatar name={item.display_name} avatar={avatars().get(item.user_id)} />
                        <span class="flex min-w-0 flex-col">
                          <span>
                            <span class="font-medium">{item.display_name}</span> <span class="text-sm opacity-70">· {whenLabel(item.finished_at, now())}</span>
                          </span>
                          <span class="text-sm">{feedLine(item)}</span>
                        </span>
                      </span>
                      <Show
                        when={myCheer(item.session_id)}
                        fallback={
                          <CheerButtons onCheer={(emoji) => void cheer(props.me, item, emoji)} />
                        }
                      >
                        {(emoji) => <span aria-label="Your cheer">{emoji()}</span>}
                      </Show>
                    </li>
                  )}
                </For>
              </ul>
            </Show>
          </div>

          <Show when={!props.profile.share_with_friends && active().length > 0}>
            <p class="text-center text-sm">
              {copy.privateNote}{" "}
              <a href="/profile?tab=details" class="link">
                {copy.privateLink}
              </a>
            </p>
          </Show>
      </Show>
    </div>
  );
}
