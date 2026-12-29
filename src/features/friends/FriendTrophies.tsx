import { For, Show } from "solid-js";
import { Avatar } from "../../app/Avatar";
import { crownOf } from "../../content/crowns";
import type { FriendEntry, Trophies } from "../../data/types";
import { earnedOf } from "../achievements/trophies";
import { Hills } from "./FeedCard";
import * as copy from "./copy";

/** FB-083: the friend at the top of their profile. The crown drops on once, when progress is shared. */
export function FriendHero(props: { name: string; avatar?: FriendEntry["avatar"]; crown?: number; workouts?: number }) {
  const crown = () => crownOf(props.crown ?? 0);
  return (
    <div>
    <div class="card overflow-hidden bg-base-200">
      <Hills wide look="workout" class="h-44 border-b-3 border-(--ink) pt-6">
        <span class="crown-in">
          <Avatar name={props.name} avatar={props.avatar} size="large" crown={props.crown} />
        </span>
      </Hills>
      <Show when={props.workouts !== undefined}>
        <span class="flex flex-col items-center p-4 text-center">
          <span class="text-xl font-bold">{copy.friendWorkouts(props.workouts!)}</span>
          <Show when={crown()}>{(c) => <span class="text-sm">{c().label}</span>}</Show>
        </span>
      </Show>
    </div>
    </div>
  );
}

/** Only what they have. What is still ahead, and food, never leaves their phone. */
export function FriendAchievements(props: { trophies?: Trophies | null }) {
  const earned = () => earnedOf(props.trophies);
  return (
    <Show when={earned().length > 0}>
      <div class="card bg-base-200 p-4" aria-label={copy.achievementsTitle}>
        <h2 class="font-bold">{copy.achievementsTitle}</h2>
        <ul class="mt-3 grid grid-cols-3 gap-x-2 gap-y-4">
          <For each={earned()}>
            {(a) => (
              <li class="flex flex-col items-center gap-1 text-center">
                <span class="shield shield-on" aria-hidden="true">
                  {a.icon}
                </span>
                <span class="text-sm leading-tight font-bold">{a.title}</span>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}
