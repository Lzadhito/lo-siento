import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { db } from "../../data/db";
import { friendAction, supabase, type FriendAction } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, FriendInvite, Poke, Profile, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { feedLine, shapeFeed, whenLabel } from "../../domain/friends/feed";
import { HIGH_FIVE, newClaps, toAnswer } from "../../domain/friends/highFive";
import { answerKey, ASK_KINDS, askedToday, newAnswers, toMe } from "../../domain/friends/ask";
import { update } from "../../data/repo";
import { useProfile } from "../profile/profileStore";
import { answer, ask, cheer, highFiveBack } from "./actions";
import { ShareToggle } from "./ShareToggle";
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
              {(p) => <FriendsBody me={me()} profile={p()} act={(a) => friendAction(supabase!, a).then(async (ok) => (ok && (await syncNow()), ok))} />}
            </Show>
          )}
        </Show>
      </Show>
    </section>
  );
}

type Data = { friends: FriendEntry[]; feed: FeedItem[]; invites: FriendInvite[]; pokes: Poke[]; reactions: Reaction[] };

/** The signed-in page. Exported for tests: `act` sends the actions that need signal. */
export function FriendsBody(props: { me: string; profile: Profile; act: (a: FriendAction) => Promise<boolean>; now?: () => Date }) {
  const now = () => props.now?.() ?? new Date();
  const data = useLiveQuery<Data>(
    async () => ({
      friends: await db.friend_list.toArray(),
      feed: await db.friend_feed.toArray(),
      invites: await db.friend_invites.toArray(),
      pokes: (await db.pokes.toArray()).filter((p) => p.deleted_at === null),
      reactions: (await db.reactions.toArray()).filter((r) => r.deleted_at === null),
    }),
    { friends: [], feed: [], invites: [], pokes: [], reactions: [] },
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
  const [email, setEmail] = createSignal("");
  const [confirming, setConfirming] = createSignal<string | null>(null);

  const active = () => data().friends.filter((f) => f.status === "active").sort((a, b) => a.display_name.localeCompare(b.display_name));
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
  // Opening the page takes the dot off the tab, and answers shown here don't need Home's card any more.
  createEffect(
    () => [...waitingIds(data().friends, data().reactions, data().pokes, props.me, now()), ...newAnswers(data().pokes, props.me, activeIds(), [], now()).map(answerKey)],
    (ids) => markSeen(props.me, ids),
  );
  const questions = () => toMe(data().pokes, props.me, activeIds(), now());
  /** The friend whose gym / walk / anything choice is open. */
  const [asking, setAsking] = createSignal<string | null>(null);

  async function run(a: FriendAction, done?: string) {
    if (!online()) return setNote(copy.needsSignal);
    const ok = await props.act(a);
    setNote(ok ? (done ?? null) : a.kind === "invite" ? copy.inviteError : copy.needsSignal);
    return ok;
  }

  return (
    <div class="flex flex-col gap-4">
      <Show when={!(props.profile.share_with_friends ?? false)}>
        <div role="alert" class="alert alert-info alert-soft text-base-content">
          <span>{copy.privateNote}</span>
        </div>
      </Show>

      <Show when={requests().length > 0}>
        <div class="card bg-base-200 p-4" aria-label={copy.requestsTitle}>
          <h2 class="font-bold">{copy.requestsTitle}</h2>
          <ul class="mt-2 flex flex-col gap-3">
            <For each={requests()}>
              {(r) => (
                <li class="flex items-center justify-between gap-2">
                  <span class="flex min-w-0 items-center gap-3">
                    <Avatar name={r.display_name} avatar={r.avatar} />
                    <span class="min-w-0 font-medium">{r.display_name}</span>
                  </span>
                  <span class="flex gap-2">
                    <button type="button" class="btn btn-primary" onClick={() => void run({ kind: "respond", id: r.friendship_id, accept: true })}>
                      Accept
                    </button>
                    <button type="button" class="btn btn-ghost" onClick={() => void run({ kind: "respond", id: r.friendship_id, accept: false })}>
                      Decline
                    </button>
                  </span>
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>

      <Show when={note()}>
        <p role="status" class="text-sm">
          {note()}
        </p>
      </Show>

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

      <Show when={props.profile.share_with_friends && props.profile.share_classes_with_friends == null}>
        <div class="card bg-base-200 gap-3 p-4" aria-label={copy.askClasses}>
          <h2 class="font-bold">{copy.askClasses}</h2>
          <p class="text-sm">{copy.askClassesHelp}</p>
          <div class="flex gap-2">
            <button type="button" class="btn btn-primary flex-1" onClick={() => void update("profiles", props.profile.id, { share_classes_with_friends: true })}>
              {copy.yes}
            </button>
            <button type="button" class="btn flex-1" onClick={() => void update("profiles", props.profile.id, { share_classes_with_friends: false })}>
              {copy.noThanks}
            </button>
          </div>
        </div>
      </Show>

      <div class="card bg-base-200 p-4" aria-label={copy.feedTitle}>
        <h2 class="font-bold">{copy.feedTitle}</h2>
        <Show when={feed().length > 0} fallback={<p class="mt-1 text-sm">{copy.feedEmpty}</p>}>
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

      <Show when={cheersForMe().length > 0}>
        <div class="card bg-base-200 p-4" aria-label={copy.cheersTitle}>
          <h2 class="font-bold">{copy.cheersTitle}</h2>
          <ul class="mt-2 flex flex-wrap gap-x-4 gap-y-2">
            <For each={cheersForMe()}>
              {(c) => (
                <li>
                  <span class="text-xl">{c.emoji}</span> {nameOf(c.from_user)}
                </li>
              )}
            </For>
          </ul>
        </div>
      </Show>

      <div class="card bg-base-200 p-4" aria-label={copy.friendsTitle}>
        <h2 class="font-bold">{copy.friendsTitle}</h2>
        <Show when={active().length > 0} fallback={<p class="mt-1 text-sm">{copy.friendsEmpty}</p>}>
          <ul class="mt-2 flex flex-col gap-3">
            <For each={active()}>
              {(f) => {
                const asked = () => askedToday(data().pokes, props.me, f.user_id, now());
                return (
                  <li class="flex flex-col gap-2">
                    <span class="flex items-center justify-between gap-2">
                      <a href={`/friends/${f.user_id}`} class="flex min-w-0 items-center gap-3 py-1">
                        <Avatar name={f.display_name} avatar={f.avatar} />
                        <span class="link min-w-0 truncate font-medium">{f.display_name}</span>
                      </a>
                      <button
                        type="button"
                        class="btn btn-sm btn-ghost"
                        aria-label={`${copy.unfriend} ${f.display_name}`}
                        onClick={async () => {
                          if (confirming() !== f.friendship_id) return setConfirming(f.friendship_id);
                          setConfirming(null);
                          await run({ kind: "unfriend", id: f.friendship_id });
                        }}
                      >
                        {confirming() === f.friendship_id ? copy.unfriendConfirm : copy.unfriend}
                      </button>
                    </span>
                    <Show
                      when={!asked()}
                      fallback={
                        <Show
                          when={asked()?.answer}
                          fallback={
                            <button type="button" class="btn w-full" disabled>
                              {copy.askedToday}
                            </button>
                          }
                        >
                          {(a) => (
                            <p role="status" class="rounded-box bg-base-100 p-3 text-center font-bold">
                              {copy.theyTold(f.display_name, copy.ANSWER_LABELS[a()])}
                            </p>
                          )}
                        </Show>
                      }
                    >
                      <Show
                        when={asking() === f.user_id}
                        fallback={
                          <button type="button" class="btn btn-primary w-full" aria-label={copy.askFriend(f.display_name)} onClick={() => setAsking(f.user_id)}>
                            {copy.ask}
                          </button>
                        }
                      >
                        <span class="flex gap-2" role="group" aria-label={copy.askFriend(f.display_name)}>
                          <For each={ASK_KINDS}>
                            {(kind) => (
                              <button
                                type="button"
                                class="btn btn-primary flex-1 px-1 whitespace-nowrap"
                                onClick={() => {
                                  setAsking(null);
                                  void ask(props.me, f.user_id, kind, now());
                                }}
                              >
                                {copy.askKinds[kind]}
                              </button>
                            )}
                          </For>
                        </span>
                      </Show>
                    </Show>
                  </li>
                );
              }}
            </For>
          </ul>
        </Show>
      </div>

      <div class="card bg-base-200 p-4" aria-label={copy.inviteTitle}>
        <h2 class="font-bold">{copy.inviteTitle}</h2>
        <p class="text-sm">{copy.inviteHelp}</p>
        <form
          class="join mt-2 w-full"
          onSubmit={async (e) => {
            e.preventDefault();
            const value = email().trim();
            if (!value) return;
            if (await run({ kind: "invite", email: value }, copy.invited)) setEmail("");
          }}
        >
          <input
            type="email"
            class="input input-lg join-item w-full"
            aria-label="Friend's email"
            placeholder="friend@gmail.com"
            autocomplete="off"
            value={email()}
            onInput={(e) => setEmail(e.currentTarget.value)}
          />
          <button type="submit" class="btn btn-lg btn-primary join-item" disabled={!online() || !email().trim()}>
            Invite
          </button>
        </form>
        <Show when={!online()}>
          <p class="mt-1 text-sm">{copy.needsSignal}</p>
        </Show>
        <Show when={data().invites.length > 0}>
          <h3 class="mt-3 text-sm font-bold">{copy.invitedTitle}</h3>
          <ul class="mt-1 flex flex-col gap-2">
            <For each={data().invites}>
              {(i) => (
                <li class="flex items-center justify-between gap-2">
                  <span class="truncate text-sm">{i.email}</span>
                  <button type="button" class="btn btn-sm btn-ghost" aria-label={`Cancel invite to ${i.email}`} onClick={() => void run({ kind: "cancel", id: i.id })}>
                    Cancel
                  </button>
                </li>
              )}
            </For>
          </ul>
        </Show>
      </div>

      <ShareToggle profile={props.profile} />
    </div>
  );
}
