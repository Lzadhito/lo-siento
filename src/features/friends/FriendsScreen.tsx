import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { db } from "../../data/db";
import { findPeople, friendAction, supabase, type FriendAction } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, Person, Poke, Profile, Race, Reaction, TogetherDay, TrainInvite } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { finishedWhat, shortLine } from "../../domain/friends/feed";
import { feedEntries, type FeedEntry } from "../../domain/friends/stream";
import { HIGH_FIVE, nameList, newClaps, toAnswer } from "../../domain/friends/highFive";
import { answerKey, newAnswers, toMe } from "../../domain/friends/ask";
import { inviteKey, invitesToMe, newInviteAnswers, plans } from "../../domain/friends/invite";
import { InviteCard, PlanList } from "./Plans";
import { useProfile } from "../profile/profileStore";
import { answer, ask, highFiveBack } from "./actions";
import { newResults, raceKey, racesToAnswer } from "../../domain/friends/race";
import { RaceTab } from "./RaceTab";
import { PeopleTab } from "./PeopleTab";
import * as copy from "./copy";
import { Avatar } from "../../app/Avatar";
import { ClapCard } from "./ClapCard";
import { FeedCard } from "./FeedCard";
import { levelText } from "./levels";
import { HighFive } from "./HighFive";
import { QuestionCard } from "./QuestionCard";
import { markSeen, seenIds } from "./seen";
import { waitingTabs } from "./waiting";
import { middle, pokeHand, riser, slideFrom, slidePill, stamp } from "../../app/motion";

const TABS = ["feed", "race", "people"] as const;

/** F42 friends: a circle like Hevy. Everyone has their own account; this page reads only the phone's caches. */
export function FriendsScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const tab = (): FriendsTab => {
    const t = new URLSearchParams(location.search).get("tab");
    return t === "people" || t === "race" ? t : "feed";
  };
  return (
    <section class="moves flex flex-col gap-4 p-4">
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
              {(p) => <FriendsBody me={me()} profile={p()} tab={tab()} find={(q) => findPeople(supabase!, q)} act={(a) => friendAction(supabase!, a).then(async (ok) => (ok && (await syncNow()), ok))} />}
            </Show>
          )}
        </Show>
      </Show>
    </section>
  );
}

export type FriendsTab = "feed" | "race" | "people";

type Data = { friends: FriendEntry[]; feed: FeedItem[]; together: TogetherDay[]; pokes: Poke[]; invites: TrainInvite[]; races: Race[]; reactions: Reaction[] };

type BodyProps = {
  me: string;
  profile: Profile;
  /** ?tab=. The Feed is what friends did, and what waits for my tap. */
  tab: FriendsTab;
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
      invites: await db.train_invites.toArray(),
      races: await db.races.toArray(),
      together: await db.together_days.toArray(),
      pokes: (await db.pokes.toArray()).filter((p) => p.deleted_at === null),
      reactions: (await db.reactions.toArray()).filter((r) => r.deleted_at === null),
    }),
    { friends: [], feed: [], together: [], invites: [], races: [], pokes: [], reactions: [] },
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
  const entries = () => feedEntries({ friends: data().friends, feed: data().feed, together: data().together, asks: data().pokes, me: props.me }, now());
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
  // Answers and results shown here don't need Home's card any more.
  createEffect(
    () => {
      if (props.tab === "race") return newResults(data().races, activeIds(), []).map(raceKey);
      return props.tab === "people"
        ? newAnswers(data().pokes, props.me, activeIds(), [], now()).map(answerKey)
        : newInviteAnswers(data().invites, activeIds(), [], now()).map(inviteKey);
    },
    (ids) => markSeen(props.me, ids),
  );
  const questions = () => toMe(data().pokes, props.me, activeIds(), now());
  async function run(a: FriendAction): Promise<boolean> {
    const ok = online() && (await props.act(a));
    setNote(ok ? null : copy.needsSignal);
    return ok;
  }
  const waiting = () => waitingTabs(data().friends, data().pokes, data().invites, data().races, props.me, now());
  // FB-087: cards rise once, and a tab change slides.
  const cards = riser();
  onCleanup(cards.stop);
  let nav: HTMLElement | undefined;
  let body: HTMLDivElement | undefined;
  /** Poked just now, so only that answer stamps in. */
  const justPoked = new Set<string>();
  createEffect(
    () => props.tab,
    (now, before) => {
      if (!before || before === now) return;
      const steps = TABS.indexOf(now) - TABS.indexOf(before);
      slidePill(nav?.children[TABS.indexOf(now)] as HTMLElement | undefined, steps);
      slideFrom(body, Math.sign(steps));
    },
  );
  const tab = (href: string, on: () => boolean, label: string, dot: () => boolean, dotLabel: string) => (
    <a href={href} class={`tab flex-1 ${on() ? "tab-active" : ""}`} aria-current={on() ? "page" : undefined}>
      {label}
      <Show when={dot()}>
        <span class="status status-lg bg-red-600 text-red-600 ml-2" role="img" aria-label={dotLabel} />
      </Show>
    </a>
  );

  const person = (id: string) => ({ display_name: nameOf(id), avatar: avatars().get(id) });
  const entry = (e: FeedEntry) => {
    if (e.kind === "together") {
      const names = nameList(e.users.map(nameOf));
      return <FeedCard ref={cards.ref(`t:${e.users.join()}`)} look="together" people={[props.profile, person(e.users[0]!)]} title={copy.trainedTogether(names)} sub={copy.togetherSub} />;
    }
    if (e.kind === "quiet") {
      const answered = e.sent?.answer;
      return (
        <FeedCard card={`q:${e.user}`} ref={cards.ref(`q:${e.user}`)} look="quiet" people={[person(e.user)]} title={copy.quiet(nameOf(e.user), e.days)} sub={copy.quietWho(nameOf(e.user))}>
          <Show
            when={e.sent}
            fallback={
              <button type="button" class="btn btn-primary" aria-label={copy.pokeFriend(nameOf(e.user))} onClick={(event) => {
                const from = middle(event.currentTarget);
                justPoked.add(e.user);
                void ask(props.me, e.user, "poke", now());
                pokeHand(from, `q:${e.user}`);
              }}>
                <span aria-hidden="true">👉</span> {copy.poke}
              </button>
            }
          >
            <span ref={(el) => justPoked.delete(e.user) && stamp(el)} role="status" class="flex min-h-10 items-center font-bold">
              {answered ? copy.ANSWER_LABELS[answered] : e.sent?.kind === "poke" ? copy.poked : copy.askedToday}
            </span>
          </Show>
        </FeedCard>
      );
    }
    const item = e.item;
    const levels = levelText(item.level_ups);
    return (
      <FeedCard card={`w:${item.session_id}`} ref={cards.ref(`w:${item.session_id}`)} look={levels ? "level" : "workout"} people={[person(item.user_id)]} title={levels ? copy.levelUp(item.display_name, levels) : copy.finished(item.display_name, finishedWhat(item))} href={`/friends/workout/${item.session_id}`} sub={shortLine(item, now())}>
        <HighFive me={props.me} item={item} sent={myCheer(item.session_id)} />
      </FeedCard>
    );
  };

  return (
    <div class="flex flex-col gap-4">
      <nav ref={nav} class="tabs tabs-box main-tabs w-full" aria-label={copy.title}>
        {tab("/friends", () => props.tab === "feed", copy.feedTab, () => props.tab !== "feed" && waiting().feed, copy.feedDot)}
        {tab("/friends?tab=race", () => props.tab === "race", copy.raceTab, () => props.tab !== "race" && waiting().race, copy.raceDot)}
        {tab("/friends?tab=people", () => props.tab === "people", copy.peopleTab, () => props.tab !== "people" && waiting().people, copy.requestsTitle)}
      </nav>

      <Show when={note()}>
        <p role="status" class="text-sm">
          {note()}
        </p>
      </Show>

      <div ref={body} class="flex flex-col gap-4">
      <Show
        when={props.tab === "feed"}
        fallback={<Show when={props.tab === "people"} fallback={<RaceTab races={data().races} friends={active()} me={props.profile} person={person} onDone={setNote} />}><PeopleTab me={props.me} friends={data().friends} pokes={data().pokes} online={online()} now={now} run={run} find={props.find} /></Show>}
      >
          <For each={questions()}>
            {(q) => (
              <QuestionCard
                name={nameOf(q.from_user)}
                avatar={avatars().get(q.from_user)}
                kind={q.kind}
                onAnswer={(a) => {
                  setNote(copy.youTold(nameOf(q.from_user), copy.ANSWER_LABELS[a]));
                  void answer(q, a);
                }}
              />
            )}
          </For>

          <For each={invitesToMe(data().invites, activeIds(), now())}>
            {(i) => <InviteCard invite={i} name={nameOf(i.user_id)} avatar={avatars().get(i.user_id)} now={now()} onAnswered={(a) => setNote(copy.youTold(nameOf(i.user_id), copy.planAnswers[a]))} />}
          </For>

          <Show when={active().length > 0}>
            <PlanList plans={plans(data().invites, activeIds(), now())} person={person} now={now()} />
            <a href="/friends/train" class="btn w-full">
              <span aria-hidden="true">🤝</span> {copy.trainTitle}
            </a>
          </Show>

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

          <div class="flex flex-col gap-4" role="feed" aria-label={copy.feedTitle}>
            <For each={entries()} fallback={
                  <div class="card bg-base-200 p-4">
                    <Show when={active().length > 0} fallback={
                        <>
                          <p class="text-sm">{copy.friendsEmpty}</p>
                          <a href="/friends?tab=people" class="btn btn-primary mt-3">
                            {copy.findFriends}
                          </a>
                        </>
                      }>
                      <p class="text-sm">{copy.feedEmpty}</p>
                    </Show>
                  </div>
                }>
              {(e) => entry(e)}
            </For>
            <Show when={entries().length > 0}>
              <FeedCard look="me" people={[props.profile]} title={copy.allSeen} sub={copy.allSeenSub}>
                <a href="/" class="btn btn-secondary">
                  {copy.start}
                </a>
              </FeedCard>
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
    </div>
  );
}
