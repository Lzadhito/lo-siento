import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { unlocked } from "../../domain/achievements/achievements";
import * as copy from "./copy";
import { readAchievements, type AchievementsData } from "./data";

/** Small Home card: count and the latest few unlocked. Opens the full list. */
export function AchievementsCard(props: { profile: Profile }) {
  const data = useLiveQuery<AchievementsData | null>(() => readAchievements(props.profile), null);
  return (
    <Show when={data()}>
      {(d) => {
        const got = () => unlocked(d().all).sort((a, b) => b.unlockedAt!.localeCompare(a.unlockedAt!));
        return (
          <a href="/achievements" class="card bg-base-200 tint-peach p-4" aria-label="Achievements">
            <div class="flex items-baseline justify-between">
              <h2 class="text-xl font-bold">{copy.homeCard}</h2>
              <span class="text-sm opacity-70">{copy.count(got().length, d().all.length)}</span>
            </div>
            <div class="mt-2 flex gap-2 text-3xl" aria-hidden="true">
              <For each={got().slice(0, 6)}>{(x) => <span>{x.icon}</span>}</For>
              <Show when={got().length === 0}>
                <span class="text-base opacity-70">{copy.intro}</span>
              </Show>
            </div>
          </a>
        );
      }}
    </Show>
  );
}
