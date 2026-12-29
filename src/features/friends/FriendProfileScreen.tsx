import { createMemo, createSignal, Match, onSettled, Show, Switch } from "solid-js";
import type { JSX } from "@solidjs/web";
import { useNavigate, useParams } from "@solidjs/router";
import { PageTitle } from "../../app/PageTitle";
import { db } from "../../data/db";
import { friendAction, friendProgress, supabase } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import type { FriendProgress } from "../../data/types";
import { DayChart } from "../progress/DayChart";
import { dayHint } from "../progress/copy";
import { liftsFrom } from "../progress/lifts";
import { friendStrengths } from "../progress/strength";
import { FriendLevels } from "../progress/StrengthLevels";
import { LiftPicker } from "../progress/WeightProgress";
import * as body from "../body/copy";
import { useLiveQuery } from "../../data/useLiveQuery";
import { FriendAchievements, FriendHero } from "./FriendTrophies";
import { FriendActivity } from "./FriendActivity";
import * as copy from "./copy";

/** FB-053: a friend's profile. What it shows is decided by the friend's choices, in the database. */
export function FriendProfileScreen() {
  const params = useParams<{ id: string }>();
  const navigate = useNavigate();
  async function unfollow(user: string): Promise<boolean> {
    const f = await db.friend_list.where("user_id").equals(user).first();
    if (!f || !(await friendAction(supabase!, { kind: "unfollow", id: f.friendship_id }))) return false;
    await syncNow();
    navigate("/friends?tab=people");
    return true;
  }
  onSettled(() => void syncNow()); // their newest activity, also when they only just turned sharing on
  return (
    <Show when={supabase && syncState().signedIn} fallback={<Page title={copy.title}><p>{supabase ? copy.needsAccount : copy.notConfigured}</p></Page>}>
      <Show when={params.id} keyed>
        {(id: string) => <FriendProfileBody user={id} load={() => friendProgress(supabase!, id)} unfollow={() => unfollow(id)} />}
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

/**
 * Exported for tests. Progress is asked from the server every time and never saved here, so "stop sharing" works at
 * once. Activity is the feed this phone already has.
 */
export function FriendProfileBody(props: { user: string; now?: () => Date; load: () => Promise<FriendProgress | null>; unfollow: () => Promise<boolean> }) {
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
  const [confirming, setConfirming] = createSignal(false);
  const [problem, setProblem] = createSignal(false);
  const unfollow = async () => {
    if (!confirming()) return setConfirming(true);
    setConfirming(false);
    setProblem(!(await props.unfollow()));
  };
  const data = () => {
    const s = state();
    return s.is === "here" ? s.data : null;
  };
  const shared = () => {
    const d = data();
    return d?.shared ? d : null;
  };
  const lifts = createMemo(() => liftsFrom((shared()?.lifts ?? []).map((l) => ({ id: l.exercise_id, day: l.day, kg: l.kg, reps: l.reps }))));
  const avatar = useLiveQuery<string | null>(async () => (await db.friend_list.where("user_id").equals(props.user).first())?.avatar ?? null, null);
  const levels = createMemo(() => friendStrengths(shared()?.level_sets ?? []));
  const weights = () => shared()?.body ?? [];
  return (
    <Page title={data()?.display_name ?? copy.title}>
      <Show when={data()}>{(d) => <FriendHero name={d().display_name} avatar={avatar()} crown={shared()?.trophies?.crown} workouts={shared()?.workouts} />}</Show>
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
          <p class="text-center text-sm">{copy.friendNotShared}</p>
        </Match>
        <Match when={shared()}>
          <FriendLevels groups={levels()} />
          <FriendAchievements trophies={shared()!.trophies} />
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
      <Show when={data()}>
        <FriendActivity user={props.user} now={props.now} />
      </Show>
      <a href="/friends?tab=people" class="btn">
        Back to friends
      </a>
      <Show when={data()}>
        <button type="button" class="btn btn-ghost btn-sm h-auto min-h-11 self-center" onClick={() => void unfollow()}>
          {confirming() ? copy.unfollowConfirm : copy.unfollow}
        </button>
        <Show when={problem()}>
          <p role="status" class="text-center text-sm">
            {copy.needsSignal}
          </p>
        </Show>
      </Show>
    </Page>
  );
}
