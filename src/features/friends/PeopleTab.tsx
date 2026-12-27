import { createSignal, For, onCleanup, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import type { FriendAction } from "../../data/supabase";
import type { FriendEntry, Person, Poke } from "../../data/types";
import { ASK_KINDS, askedToday } from "../../domain/friends/ask";
import { ask } from "./actions";
import * as copy from "./copy";

type Props = {
  me: string;
  friends: readonly FriendEntry[];
  pokes: readonly Poke[];
  online: boolean;
  now: () => Date;
  run: (a: FriendAction) => Promise<boolean>;
  find: (query: string) => Promise<Person[]>;
};

const Row = (props: { person: Person; href?: string; children?: JSX.Element }) => (
  <span class="flex items-center justify-between gap-2">
    <Show
      when={props.href}
      fallback={
        <span class="flex min-w-0 items-center gap-3 py-1">
          <Avatar name={props.person.display_name} avatar={props.person.avatar} />
          <span class="min-w-0 truncate font-medium">{props.person.display_name}</span>
        </span>
      }
    >
      <a href={props.href} class="flex min-w-0 items-center gap-3 py-1">
        <Avatar name={props.person.display_name} avatar={props.person.avatar} />
        <span class="min-w-0 truncate font-medium">{props.person.display_name}</span>
      </a>
    </Show>
    <span class="flex shrink-0 gap-2">{props.children}</span>
  </span>
);

/** FB-057: find people by name, answer requests, and your friends. While searching, only the results show. */
export function PeopleTab(props: Props) {
  const [query, setQuery] = createSignal("");
  /** Null: nothing asked yet, or the answer is on its way. */
  const [found, setFound] = createSignal<Person[] | null>(null);
  const [problem, setProblem] = createSignal(false);
  /** The person whose button is on its way to the server. */
  const [busy, setBusy] = createSignal<string | null>(null);
  let timer: ReturnType<typeof setTimeout> | undefined;
  let latest = 0;
  onCleanup(() => clearTimeout(timer));

  const searching = () => query().trim().length >= 2;
  function search(value: string) {
    setQuery(value);
    setFound(null);
    setProblem(false);
    clearTimeout(timer);
    const mine = ++latest;
    const q = value.trim();
    if (q.length < 2) return;
    timer = setTimeout(async () => {
      try {
        const people = await props.find(q);
        if (mine === latest) setFound(people);
      } catch {
        if (mine === latest) setProblem(true);
      }
    }, 300);
  }

  const byName = (a: FriendEntry, b: FriendEntry) => a.display_name.localeCompare(b.display_name);
  const having = (status: FriendEntry["status"]) => props.friends.filter((f) => f.status === status).sort(byName);
  const act = async (who: string, a: FriendAction) => {
    setBusy(who);
    await props.run(a);
    setBusy(null);
  };

  const answerButtons = (f: FriendEntry) => (
    <>
      <button type="button" class="btn btn-sm btn-primary" aria-label={`${copy.accept} ${f.display_name}`} disabled={busy() === f.user_id} onClick={() => void act(f.user_id, { kind: "respond", id: f.friendship_id, accept: true })}>
        {copy.accept}
      </button>
      <button type="button" class="btn btn-sm btn-ghost" aria-label={`${copy.reject} ${f.display_name}`} disabled={busy() === f.user_id} onClick={() => void act(f.user_id, { kind: "respond", id: f.friendship_id, accept: false })}>
        {copy.reject}
      </button>
    </>
  );
  const requestedButton = (f: FriendEntry) => (
    <button type="button" class="btn btn-sm" aria-label={copy.takeBack(f.display_name)} disabled={busy() === f.user_id} onClick={() => void act(f.user_id, { kind: "unfollow", id: f.friendship_id })}>
      {copy.requested}
    </button>
  );
  const list = (title: string, people: FriendEntry[], row: (f: FriendEntry) => JSX.Element) => (
    <Show when={people.length > 0}>
      <div class="card bg-base-200 p-4" aria-label={title}>
        <h2 class="font-bold">{title}</h2>
        <ul class="mt-2 flex flex-col gap-3">
          <For each={people}>{(f) => <li>{row(f)}</li>}</For>
        </ul>
      </div>
    </Show>
  );

  return (
    <>
      <input
        type="search"
        class="input input-lg w-full"
        aria-label={copy.findLabel}
        placeholder={copy.findLabel}
        autocomplete="off"
        value={query()}
        onInput={(e) => search(e.currentTarget.value)}
      />
      <Show
        when={searching()}
        fallback={
          <>
            {list(copy.requestsTitle, having("pending"), (f) => <Row person={f}>{answerButtons(f)}</Row>)}
            <Show when={having("active").length === 0 && having("pending").length === 0}>
              <p class="text-center">{copy.friendsEmpty}</p>
            </Show>
            {list(copy.friendsTitle, having("active"), (f) => <FriendRow {...props} friend={f} />)}
            {list(copy.requestedTitle, having("requested"), (f) => <Row person={f}>{requestedButton(f)}</Row>)}
          </>
        }
      >
        <div class="card bg-base-200 p-4" aria-label={copy.resultsTitle}>
          <Show when={props.online && !problem()} fallback={<p>{copy.needsSignal}</p>}>
            <Show when={found()} fallback={<span class="loading loading-spinner" aria-label={copy.searching} />}>
              {(people) => (
                <Show when={people().length > 0} fallback={<p>{copy.nobody}</p>}>
                  <ul class="flex flex-col gap-3">
                    <For each={people()}>
                      {(p) => {
                        const known = () => props.friends.find((f) => f.user_id === p.user_id);
                        const as = (status: FriendEntry["status"]) => {
                          const f = known();
                          return f?.status === status ? f : null;
                        };
                        return (
                          <li>
                            <Row person={p} href={as("active") ? `/friends/${p.user_id}` : undefined}>
                              <Show when={as("active")}>
                                <span class="text-sm">{copy.alreadyFriends}</span>
                              </Show>
                              <Show when={as("pending")}>{(f) => answerButtons(f())}</Show>
                              <Show when={as("requested")}>{(f) => requestedButton(f())}</Show>
                              <Show when={!known()}>
                                <button type="button" class="btn btn-sm btn-primary" aria-label={`${copy.follow} ${p.display_name}`} disabled={busy() === p.user_id} onClick={() => void act(p.user_id, { kind: "follow", user: p.user_id })}>
                                  {copy.follow}
                                </button>
                              </Show>
                            </Row>
                          </li>
                        );
                      }}
                    </For>
                  </ul>
                </Show>
              )}
            </Show>
          </Show>
        </div>
      </Show>
    </>
  );
}

/** A friend: the name opens their profile, "Moving today?" is one small button. */
function FriendRow(props: Pick<Props, "me" | "pokes" | "now"> & { friend: FriendEntry }) {
  const [choosing, setChoosing] = createSignal(false);
  const asked = () => askedToday(props.pokes, props.me, props.friend.user_id, props.now());
  return (
    <span class="flex flex-col gap-2">
      <Row person={props.friend} href={`/friends/${props.friend.user_id}`}>
        <Show
          when={!asked()}
          fallback={
            <Show when={!asked()?.answer}>
              <span class="text-sm">{copy.askedToday}</span>
            </Show>
          }
        >
          <button type="button" class="btn btn-sm" aria-label={copy.askFriend(props.friend.display_name)} aria-expanded={choosing() ? "true" : "false"} onClick={() => setChoosing((c) => !c)}>
            {copy.ask}
          </button>
        </Show>
      </Row>
      <Show when={asked()?.answer}>
        {(a) => (
          <span role="status" class="rounded-box bg-base-100 p-2 text-center font-bold">
            {copy.theyTold(props.friend.display_name, copy.ANSWER_LABELS[a()])}
          </span>
        )}
      </Show>
      <Show when={choosing() && !asked()}>
        <span class="flex gap-2" role="group" aria-label={copy.askFriend(props.friend.display_name)}>
          <For each={ASK_KINDS}>
            {(kind) => (
              <button type="button" class="btn btn-primary flex-1 px-1 whitespace-nowrap" onClick={() => void ask(props.me, props.friend.user_id, kind, props.now())}>
                {copy.askKinds[kind]}
              </button>
            )}
          </For>
        </span>
      </Show>
    </span>
  );
}
