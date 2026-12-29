import { createSignal, Match, Show, Switch } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { db } from "../../data/db";
import { syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, Poke, Profile, Race, Reaction, TrainInvite } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { finishedWhat, whenLabel } from "../../domain/friends/feed";
import { HIGH_FIVE, homeCard, type HomeCard } from "../../domain/friends/highFive";
import { answerKey } from "../../domain/friends/ask";
import { inviteKey } from "../../domain/friends/invite";
import { raceKey } from "../../domain/friends/race";
import { RaceAsk, RaceCard } from "./RaceCards";
import { InviteCard, planLine } from "./Plans";
import { answer, cheer, highFiveBack } from "./actions";
import { CheerButtons } from "./CheerButtons";
import { ClapCard } from "./ClapCard";
import * as copy from "./copy";
import { QuestionCard } from "./QuestionCard";
import { markSeen, seenIds } from "./seen";

/** Home's one friends card (FB-049). Nothing to answer, no friends or signed out: no card. */
export function FriendsCard() {
  return <Show when={syncState().signedIn ? syncState().userId : null}>{(me) => <FriendsCardBody me={me()} />}</Show>;
}

type Data = { friends: FriendEntry[]; feed: FeedItem[]; cheers: Reaction[]; asks: Poke[]; invites: TrainInvite[]; races: Race[]; profile?: Profile };

/** Exported for tests. */
export function FriendsCardBody(props: { me: string; now?: () => Date }) {
  const now = () => props.now?.() ?? new Date();
  const data = useLiveQuery<Data>(async () => ({ friends: await db.friend_list.toArray(), feed: await db.friend_feed.toArray(), cheers: await db.reactions.toArray(), asks: await db.pokes.toArray(), invites: await db.train_invites.toArray(), races: await db.races.toArray(), profile: (await db.profiles.toArray()).find((p) => !p.deleted_at) }), { friends: [], feed: [], cheers: [], asks: [], invites: [], races: [] });
  const [seen, setSeen] = createSignal<readonly string[]>(seenIds(props.me));
  /** What the last tap did, once nothing else is left to show. */
  const [done, setDone] = createSignal<string | null>(null);

  const friend = (id: string) => data().friends.find((f) => f.user_id === id);
  const person = (id: string) => friend(id) ?? { display_name: copy.aFriend, avatar: null };
  const mine = () => data().profile ?? { display_name: "", avatar: null };
  const nameOf = (id: string) => friend(id)?.display_name ?? copy.aFriend;
  const view = () =>
    homeCard({ feed: data().feed, cheers: data().cheers, asks: data().asks, invites: data().invites, races: data().races, me: props.me, friends: new Set(data().friends.filter((f) => f.status === "active").map((f) => f.user_id)), seen: seen() }, now());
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
        <Show when={done()}>
          {(line) => (
            <p role="status" class="card bg-base-200 p-4 font-medium">
              {line()}
            </p>
          )}
        </Show>
      }
    >
      <Match when={as("clap")}>{(c) => <ClapCard me={props.me} claps={c().claps} nameOf={nameOf} onDone={(keys) => setSeen((s) => [...s, ...keys])} />}</Match>
      <Match when={as("question")}>
        {(c) => {
          const from = () => c().ask.from_user;
          return (
            <div class="flex flex-col gap-2">
              <QuestionCard
                name={nameOf(from())}
                avatar={friend(from())?.avatar}
                kind={c().ask.kind}
                onAnswer={(a) => {
                  setDone(copy.youTold(nameOf(from()), copy.ANSWER_LABELS[a]));
                  void answer(c().ask, a);
                }}
              />
              {rest()}
            </div>
          );
        }}
      </Match>
      <Match when={as("answer")}>
        {(c) => {
          const from = () => c().ask.to_user;
          return (
            <div class="card gap-3 bg-base-200 p-4" aria-label={copy.title}>
              <span class="flex items-center gap-3">
                <Avatar name={nameOf(from())} avatar={friend(from())?.avatar} />
                <span class="min-w-0 text-lg font-bold">{copy.theyTold(nameOf(from()), copy.ANSWER_LABELS[c().ask.answer!])}</span>
              </span>
              <button
                type="button"
                class="btn btn-primary w-full"
                onClick={() => {
                  const key = answerKey(c().ask);
                  markSeen(props.me, [key]);
                  setSeen((s) => [...s, key]);
                }}
              >
                {copy.answerSeen}
              </button>
              {rest()}
            </div>
          );
        }}
      </Match>
      <Match when={as("invite")}>
        {(c) => (
          <div class="flex flex-col gap-2">
            <InviteCard invite={c().invite} name={nameOf(c().invite.user_id)} avatar={friend(c().invite.user_id)?.avatar} now={now()} onAnswered={(a) => setDone(copy.youTold(nameOf(c().invite.user_id), copy.planAnswers[a]))} />
            {rest()}
          </div>
        )}
      </Match>
      <Match when={as("race")}>
        {(c) => (
          <div class="flex flex-col gap-2">
            <RaceAsk race={c().race} me={mine()} them={person(c().race.user_id)} onDone={setDone} />
            {rest()}
          </div>
        )}
      </Match>
      <Match when={as("raceDone")}>
        {(c) => (
          <RaceCard race={c().race} me={mine()} them={person(c().race.user_id)}>
            <button
              type="button"
              class="btn btn-primary w-full"
              onClick={() => {
                const key = raceKey(c().race);
                markSeen(props.me, [key]);
                setSeen((s) => [...s, key]);
              }}
            >
              {copy.clapDone}
            </button>
          </RaceCard>
        )}
      </Match>
      <Match when={as("inviteAnswer")}>
        {(c) => {
          const from = () => c().invite.user_id;
          return (
            <div class="card gap-3 bg-base-200 p-4" aria-label={copy.title}>
              <span class="flex items-center gap-3">
                <Avatar name={nameOf(from())} avatar={friend(from())?.avatar} />
                <span class="flex min-w-0 flex-col">
                  <span class="text-lg font-bold">{copy.theyTold(nameOf(from()), copy.planAnswers[c().invite.answer!])}</span>
                  <span class="text-sm">{planLine(c().invite, now())}</span>
                </span>
              </span>
              <button
                type="button"
                class="btn btn-primary w-full"
                onClick={() => {
                  const key = inviteKey(c().invite);
                  markSeen(props.me, [key]);
                  setSeen((s) => [...s, key]);
                }}
              >
                {copy.answerSeen}
              </button>
              {rest()}
            </div>
          );
        }}
      </Match>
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
                  setDone(copy.sentHighFive(item().display_name));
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
