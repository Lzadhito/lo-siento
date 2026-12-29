import { createSignal, Show } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { db } from "../../data/db";
import { supabase } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import type { FriendEntry, Race } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { canRace, FIRST_GOAL } from "../../domain/friends/race";
import { FriendPick } from "./FriendPick";
import { GoalPicker, sendRace, type RaceAct } from "./RaceCards";
import * as copy from "./copy";

/** FB-083: pick one friend and a goal. It starts once they say yes. */
export function RaceNewScreen() {
  const location = useLocation();
  const navigate = useNavigate();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">{copy.newRace}</h1>
      <Show when={supabase && syncState().signedIn} fallback={<p>{supabase ? copy.needsAccount : copy.notConfigured}</p>}>
        <RaceNewBody first={new URLSearchParams(location.search).get("with")} act={sendRace} onDone={() => navigate("/friends?tab=race")} />
      </Show>
      <a href="/friends?tab=race" class="btn btn-ghost self-center">
        Back to friends
      </a>
    </section>
  );
}

/** Exported for tests. `first`: who is picked when it opens. */
export function RaceNewBody(props: { first?: string | null; act: RaceAct; onDone: () => void }) {
  const data = useLiveQuery<{ friends: FriendEntry[]; races: Race[] } | null>(async () => ({ friends: await db.friend_list.toArray(), races: await db.races.toArray() }), null);
  const active = () => (data()?.friends ?? []).filter((f) => f.status === "active").sort((a, b) => a.display_name.localeCompare(b.display_name));
  const free = () => canRace(active(), data()?.races ?? []);
  const [picked, setPicked] = createSignal<string | null>(null);
  const them = () => free().find((f) => f.user_id === (picked() ?? props.first));
  const [goal, setGoal] = createSignal(FIRST_GOAL);
  const [busy, setBusy] = createSignal(false);
  const [problem, setProblem] = createSignal(false);
  async function challenge() {
    setBusy(true);
    const ok = await props.act({ kind: "start", user: them()!.user_id, goal: goal() });
    setBusy(false);
    setProblem(!ok);
    if (ok) props.onDone();
  }
  return (
    <Show when={data()}>
      <Show
        when={free().length > 0}
        fallback={
          <div class="card bg-base-200 p-4">
            <p>{active().length > 0 ? copy.racingAll : copy.friendsEmpty}</p>
            <Show when={active().length === 0}>
              <a href="/friends?tab=people" class="btn btn-primary mt-3">
                {copy.findFriends}
              </a>
            </Show>
          </div>
        }
      >
        <div class="card gap-3 bg-base-200 p-4">
          <h2 class="text-lg">{copy.raceWho}</h2>
          <FriendPick one label={copy.raceWho} friends={free()} picked={them() ? [them()!.user_id] : []} onPick={(ids) => setPicked(ids[0]!)} />
          <h2 class="text-lg">{copy.firstToLabel}</h2>
          <GoalPicker goal={goal()} onChange={setGoal} />
          <button type="button" class="btn btn-primary btn-lg mt-2 h-auto min-h-14 w-full" disabled={busy() || !them()} onClick={() => void challenge()}>
            {them() ? copy.challenge(them()!.display_name) : copy.pickFriend}
          </button>
          <p class="text-center text-sm">
            {them() ? `${copy.startsWhen(them()!.display_name)} ` : ""}
            {copy.raceShares}
          </p>
          <Show when={problem()}>
            <p role="status" class="text-center font-bold">
              {copy.needsSignal}
            </p>
          </Show>
        </div>
      </Show>
    </Show>
  );
}
