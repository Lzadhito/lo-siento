import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { unlocked, type Group, type Status } from "../../domain/achievements/achievements";
import { useProfile } from "../profile/profileStore";
import * as copy from "./copy";
import { readAchievements, type AchievementsData } from "./data";
import { readProgress, type Progress } from "../progress/data";
import { Rewards } from "../progress/ProgressCards";
import { BackHome } from "../../app/BackHome";

const GROUPS: Group[] = ["training", "weeks", "food"];

export function AchievementsScreen() {
  const { profile } = useProfile();
  return <Show when={profile()}>{(p) => <AchievementsBody profile={p()} />}</Show>;
}

function AchievementsBody(props: { profile: Profile }) {
  const data = useLiveQuery<AchievementsData | null>(() => readAchievements(props.profile), null);
  const progress = useLiveQuery<Progress | null>(() => readProgress(props.profile), null);
  return (
    <section class="flex flex-col gap-4 p-4">
      <BackHome />
      <h1 class="text-2xl font-bold">{copy.title}</h1>
      <Show when={data()}>
        {(d) => {
          const got = () => unlocked(d().all).length;
          const pct = () => Math.round((got() / d().all.length) * 100);
          return (
            <>
              <div class="card bg-base-200 flex-row items-center gap-4 p-4" aria-label="Achievements summary">
                <div class="radial-progress text-primary shrink-0 font-bold" style={{ "--value": pct(), "--size": "4.5rem", "--thickness": "0.6rem" }} role="progressbar" aria-valuenow={pct()}>
                  <span class="text-base-content">{got()}</span>
                </div>
                <div>
                  <p class="text-xl font-bold">{copy.count(got(), d().all.length)}</p>
                  <p class="text-sm opacity-70">{copy.intro}</p>
                </div>
              </div>
              <Show when={progress()}>{(pr) => <Rewards profile={props.profile} rewards={pr().rewards} />}</Show>
              <For each={GROUPS}>
                {(g) => (
                  <div class="flex flex-col gap-2" role="list" aria-label={copy.groups[g]}>
                    <h2 class="text-lg font-bold">{copy.groups[g]}</h2>
                    <div class="grid grid-cols-2 gap-3">
                      <For each={d().all.filter((x) => x.group === g)}>{(x) => <Tile item={x} />}</For>
                    </div>
                  </div>
                )}
              </For>
            </>
          );
        }}
      </Show>
    </section>
  );
}

function Tile(props: { item: Status }) {
  const on = () => props.item.unlockedAt !== null;
  return (
    <div
      role="listitem"
      aria-label={`${props.item.title}${on() ? ", unlocked" : ""}`}
      class={`card gap-1 p-3 ${on() ? "bg-primary text-primary-content" : "bg-base-100"}`}
      data-unlocked={on() ? "true" : "false"}
    >
      <span class={`text-3xl ${on() ? "" : "opacity-40 grayscale"}`} aria-hidden="true">
        {props.item.icon}
      </span>
      <p class="font-bold leading-tight">{props.item.title}</p>
      <p class="text-xs opacity-80">{props.item.how}</p>
      <Show
        when={props.item.unlockedAt}
        fallback={
          <div class="mt-auto pt-1">
            <progress class="progress progress-primary w-full" value={props.item.have} max={props.item.n} />
            <p class="text-xs opacity-70">{copy.ahead(props.item.have, props.item.n)}</p>
          </div>
        }
      >
        {(at) => <span class="badge badge-sm bg-base-100 text-base-content mt-auto">{copy.unlockedOn(at())}</span>}
      </Show>
    </div>
  );
}
