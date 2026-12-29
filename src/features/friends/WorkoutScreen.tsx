import { createSignal, For, Match, onSettled, Show, Switch } from "solid-js";
import { useParams } from "@solidjs/router";
import { Avatar } from "../../app/Avatar";
import { drawingCredit, findExercise, mediaCredit, photosFor } from "../../content";
import { classNameOf } from "../../content/class-types";
import { db } from "../../data/db";
import { friendWorkout, supabase } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import type { FeedItem, FriendEntry, FriendWorkout, Reaction } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { finishedWhat, whenLabel } from "../../domain/friends/feed";
import { setsText } from "../progress/lifts";
import { ActivityIcon } from "../session/ActivityIcon";
import { isTimed } from "../session/plan";
import { Hills } from "./FeedCard";
import { HighFive } from "./HighFive";
import { levelText } from "./levels";
import * as copy from "./copy";

/** FB-083: one workout of a friend, opened from the feed. */
export function WorkoutScreen() {
  const params = useParams<{ id: string }>();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">{copy.workoutTitle}</h1>
      <Show when={supabase && syncState().signedIn && syncState().userId} fallback={<p>{supabase ? copy.needsAccount : copy.notConfigured}</p>}>
        {(me) => (
          <Show when={params.id} keyed>
            {(id: string) => <WorkoutBody id={id} me={me()} load={() => friendWorkout(supabase!, id)} />}
          </Show>
        )}
      </Show>
      <a href="/friends" class="btn">
        Back to friends
      </a>
    </section>
  );
}

type State = { is: "loading" } | { is: "offline" } | { is: "gone" } | { is: "here"; data: FriendWorkout };
type Cached = { item: FeedItem; friend?: FriendEntry; cheer?: Reaction };

/** Exported for tests. Asked from the server every time and never saved here, so "stop sharing" works at once. */
export function WorkoutBody(props: { id: string; me: string; load: () => Promise<FriendWorkout | null>; now?: () => Date }) {
  const now = () => props.now?.() ?? new Date();
  const cached = useLiveQuery<Cached | null>(async () => {
    const item = await db.friend_feed.get(props.id);
    if (!item) return null;
    const cheer = (await db.reactions.toArray()).find((r) => r.from_user === props.me && r.session_id === props.id && !r.deleted_at);
    return { item, friend: await db.friend_list.where("user_id").equals(item.user_id).first(), cheer };
  }, null);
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
  const exercises = () => {
    const d = data();
    return d && "exercises" in d ? d.exercises : null;
  };
  const sport = () => {
    const d = data();
    return d && "type" in d ? d : null;
  };
  // Both kinds of picture ask for their own credit line.
  const credits = () => [...new Set((exercises() ?? []).flatMap((e) => photosFor(e.exercise_id) ?? []).map((p) => (p.drawn ? drawingCredit : mediaCredit)))];

  return (
    <div class="flex flex-col gap-4">
      <Show when={state().is !== "gone" && cached()}>
        {(c) => (
          <div class="card overflow-hidden bg-base-200">
            <Hills wide look={levelText(c().item.level_ups) ? "level" : "workout"} class="h-32 border-b-3 border-(--ink)">
              <Avatar name={c().item.display_name} avatar={c().friend?.avatar} size="large" />
            </Hills>
            <div class="flex flex-col gap-3 p-4">
              <span class="flex flex-col">
                <h2 class="text-xl leading-tight wrap-anywhere">{copy.finished(c().item.display_name, finishedWhat(c().item))}</h2>
                <span>{whenLabel(c().item.finished_at, now())}</span>
                <Show when={levelText(c().item.level_ups)}>{(l) => <span class="badge badge-accent mt-2 h-auto">{copy.levelUp(c().item.display_name, l())}</span>}</Show>
              </span>
              <span class="flex items-center justify-between gap-2">
                <a href={`/friends/${c().item.user_id}`} class="btn btn-ghost min-w-0 px-2">
                  <span class="truncate">{copy.profileOf(c().item.display_name)}</span> ›
                </a>
                <HighFive me={props.me} item={c().item} sent={c().cheer?.emoji} />
              </span>
            </div>
          </div>
        )}
      </Show>
      <Switch>
        <Match when={state().is === "loading"}>
          <span class="loading loading-spinner self-center" />
        </Match>
        <Match when={state().is === "gone"}>
          <p>{copy.workoutGone}</p>
        </Match>
        <Match when={state().is === "offline"}>
          <div class="card bg-base-200 gap-3 p-4">
            <p>{copy.needsSignal}</p>
            <button type="button" class="btn btn-primary" onClick={() => void load()}>
              {copy.retry}
            </button>
          </div>
        </Match>
        <Match when={sport()}>
          {(s) => (
            <div class="card flex-row items-center gap-4 bg-base-200 p-4">
              <ActivityIcon id={s().type} />
              <span class="flex flex-col">
                <span class="text-lg font-bold">{classNameOf({ class_type: s().type, custom_name: null })}</span>
                <span>{copy.minutes(s().minutes)}</span>
              </span>
            </div>
          )}
        </Match>
        <Match when={exercises()}>
          {(list) => (
            <>
              <ul class="flex flex-col gap-3">
                <For each={list()}>
                  {(e) => {
                    const known = findExercise(e.exercise_id);
                    const photo = photosFor(e.exercise_id);
                    return (
                      <li class="card flex-row items-center gap-3 bg-base-200 p-3">
                        <Show when={photo} fallback={<span class="flex w-20 shrink-0 justify-center"><ActivityIcon id="workout" /></span>}>
                          <img src={photo!.start} alt="" loading="lazy" decoding="async" class="aspect-[3/2] w-20 shrink-0 rounded-box object-cover" />
                        </Show>
                        <span class="flex min-w-0 flex-col">
                          <span class="font-bold wrap-anywhere">{known?.name ?? copy.anExercise}</span>
                          <span class="text-sm">{e.lifts?.length ? setsText({ sets: e.lifts }, !!known && isTimed(known)) : copy.sets(e.sets)}</span>
                        </span>
                      </li>
                    );
                  }}
                </For>
              </ul>
              <For each={credits()}>{(c) => <p class="text-center text-xs opacity-70">{c}</p>}</For>
            </>
          )}
        </Match>
      </Switch>
    </div>
  );
}
