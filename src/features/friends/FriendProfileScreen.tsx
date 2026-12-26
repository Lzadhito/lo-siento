import { createMemo, createSignal, Match, onSettled, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useParams } from "@solidjs/router";
import { PageTitle } from "../../app/PageTitle";
import { friendProgress, supabase } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import type { FriendProgress } from "../../data/types";
import { DayChart } from "../progress/DayChart";
import { dayHint } from "../progress/copy";
import { liftsFrom } from "../progress/lifts";
import { LiftPicker } from "../progress/WeightProgress";
import * as body from "../body/copy";
import * as copy from "./copy";

/** FB-051: a friend's profile. What it shows is decided by the friend's choices, in the database. */
export function FriendProfileScreen() {
  const params = useParams<{ id: string }>();
  return (
    <Show when={supabase && syncState().signedIn} fallback={<Page title={copy.title}><p>{supabase ? copy.needsAccount : copy.notConfigured}</p></Page>}>
      <Show when={params.id} keyed>
        {(id: string) => <FriendProfileBody load={() => friendProgress(supabase!, id)} />}
      </Show>
    </Show>
  );
}

const Page = (props: { title: string; children: JSX.Element }) => (
  <section class="flex flex-col gap-4 p-4">
    <PageTitle>{props.title}</PageTitle>
    {props.children}
  </section>
);

type State = { is: "loading" } | { is: "offline" } | { is: "gone" } | { is: "here"; data: FriendProgress };

/** Exported for tests. Asks the server every time and saves nothing on this phone, so "stop sharing" works at once. */
export function FriendProfileBody(props: { load: () => Promise<FriendProgress | null> }) {
  const [state, setState] = createSignal<State>({ is: "loading" });
  const load = async () => {
    setState({ is: "loading" });
    try {
      const data = await props.load();
      setState(data ? { is: "here", data } : { is: "gone" });
    } catch {
      setState({ is: "offline" });
    }
  };
  onSettled(() => void load());
  const data = () => {
    const s = state();
    return s.is === "here" ? s.data : null;
  };
  const shared = () => {
    const d = data();
    return d?.shared ? d : null;
  };
  const lifts = createMemo(() => liftsFrom((shared()?.lifts ?? []).map((l) => ({ id: l.exercise_id, day: l.day, kg: l.kg, reps: l.reps }))));
  const weights = () => shared()?.body ?? [];
  return (
    <Page title={data()?.display_name ?? copy.title}>
      <Switch>
        <Match when={state().is === "loading"}>
          <span class="loading loading-spinner" />
        </Match>
        <Match when={state().is === "gone"}>
          <p>{copy.friendGone}</p>
        </Match>
        <Match when={state().is === "offline"}>
          <div class="card bg-base-200 gap-3 p-4">
            <p>{copy.friendOffline}</p>
            <button type="button" class="btn btn-primary" onClick={() => void load()}>
              {copy.retry}
            </button>
          </div>
        </Match>
        <Match when={data() && !shared()}>
          <div class="card bg-base-200 p-4">
            <p>{copy.friendNotShared(data()!.display_name)}</p>
          </div>
        </Match>
        <Match when={shared()}>
          <div class="card bg-base-200 p-4">
            <p class="text-xl font-bold">{copy.friendWorkouts(shared()!.workouts)}</p>
          </div>
          <LiftPicker lifts={lifts()} empty={copy.friendNoLifts} />
          <Show when={weights().length > 0}>
            <div class="card bg-base-200 p-4" aria-label={body.title}>
              <h2 class="font-bold">{body.title}</h2>
              <DayChart
                name={body.title}
                unit="kg"
                days={weights().map((w) => ({ day: w.day, value: w.kg }))}
                detail={(i) => `${weights()[i]!.kg} kg`}
                hint={weights().length > 1 ? dayHint : ""}
              />
            </div>
          </Show>
        </Match>
      </Switch>
      <a href="/friends" class="btn">
        Back to friends
      </a>
    </Page>
  );
}
