import { createSignal, For, Show } from "solid-js";
import type { JSX } from "@solidjs/web";
import { db } from "../../data/db";
import { supabase, type InviteAction } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import type { FriendEntry, TrainInvite } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { ASK_KINDS, type AskKind } from "../../domain/friends/ask";
import { nameList } from "../../domain/friends/highFive";
import { dayName, inviteDays, PARTS, partsLeft, plans, type Part } from "../../domain/friends/invite";
import { FriendPick } from "./FriendPick";
import { PlanList, send } from "./Plans";
import * as copy from "./copy";

/** FB-083: pick friends, what, a day and a part of it. */
export function TrainScreen() {
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">{copy.trainTitle}</h1>
      <Show when={supabase && syncState().signedIn} fallback={<p>{supabase ? copy.needsAccount : copy.notConfigured}</p>}>
        <TrainBody />
      </Show>
      <a href="/friends" class="btn btn-ghost self-center">
        Back to friends
      </a>
    </section>
  );
}

/** Exported for tests. */
export function TrainBody(props: { now?: () => Date; act?: (a: InviteAction) => Promise<boolean> }) {
  const now = () => props.now?.() ?? new Date();
  const data = useLiveQuery<{ friends: FriendEntry[]; invites: TrainInvite[] } | null>(async () => ({ friends: await db.friend_list.toArray(), invites: await db.train_invites.toArray() }), null);
  const friends = () => (data()?.friends ?? []).filter((f) => f.status === "active").sort((a, b) => a.display_name.localeCompare(b.display_name));
  const ids = () => new Set(friends().map((f) => f.user_id));
  const person = (id: string) => friends().find((f) => f.user_id === id) ?? { display_name: copy.aFriend, avatar: null };

  const [users, setUsers] = createSignal<string[]>([]);
  const [what, setWhat] = createSignal<AskKind>("gym");
  const [day, setDay] = createSignal(inviteDays(now())[1]!);
  const [part, setPart] = createSignal<Part>("morning");
  const [busy, setBusy] = createSignal(false);
  const [note, setNote] = createSignal<string | null>(null);
  const picked = () => users().filter((u) => ids().has(u));
  const names = () => nameList(picked().map((u) => person(u).display_name));
  const pickDay = (d: string) => {
    setDay(d);
    const left = partsLeft(d, now());
    if (!left.includes(part())) setPart(left[0]!);
  };
  async function invite() {
    const to = names();
    setBusy(true);
    const ok = await (props.act ?? send)({ kind: "invite", users: picked(), what: what(), day: day(), part: part() });
    setBusy(false);
    setNote(ok ? copy.invited(to) : copy.needsSignal);
    if (ok) setUsers([]);
  }

  const option = (label: string, on: () => boolean, pick: () => void, more: { off?: () => boolean; class?: string } = {}): JSX.Element => (
    <button type="button" role="radio" aria-checked={on() ? "true" : "false"} disabled={more.off?.() ?? false} class={`btn px-2 whitespace-nowrap ${on() ? "btn-secondary" : ""} ${more.class ?? "flex-1"}`} onClick={pick}>
      {label}
    </button>
  );

  return (
    <Show when={data()}>
      <Show
        when={friends().length > 0}
        fallback={
          <div class="card bg-base-200 p-4">
            <p>{copy.friendsEmpty}</p>
            <a href="/friends?tab=people" class="btn btn-primary mt-3">
              {copy.findFriends}
            </a>
          </div>
        }
      >
        <div class="card gap-3 bg-base-200 p-4">
          <h2 class="text-lg">{copy.who}</h2>
          <FriendPick label={copy.who} friends={friends()} picked={picked()} onPick={setUsers} />
          <h2 class="text-lg">{copy.what}</h2>
          <div class="flex gap-2" role="radiogroup" aria-label={copy.what}>
            <For each={ASK_KINDS}>{(k) => option(copy.askKinds[k], () => what() === k, () => setWhat(k))}</For>
          </div>
          <h2 class="text-lg">{copy.whenLabel}</h2>
          <div class="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1.5" role="radiogroup" aria-label={copy.whenLabel}>
            <For each={inviteDays(now())}>{(d) => option(dayName(d, now()), () => day() === d, () => pickDay(d), { class: "shrink-0" })}</For>
          </div>
          <div class="flex gap-2" role="radiogroup" aria-label={copy.trainTitle}>
            <For each={PARTS}>{(p) => option(copy.parts[p], () => part() === p, () => setPart(p), { off: () => !partsLeft(day(), now()).includes(p) })}</For>
          </div>
          <button type="button" class="btn btn-primary btn-lg mt-2 h-auto min-h-14 w-full" disabled={busy() || picked().length === 0} onClick={() => void invite()}>
            {copy.inviteNames(names())}
          </button>
          <Show when={note()}>
            <p role="status" class="text-center font-bold">
              {note()}
            </p>
          </Show>
        </div>
        <PlanList plans={plans(data()!.invites, ids(), now())} person={person} now={now()} act={props.act} />
      </Show>
    </Show>
  );
}
