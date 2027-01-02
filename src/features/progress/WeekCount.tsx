import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { DAY_NAMES_LONG, dayIndex } from "../../domain/week/plan";
import { nextGoodDay } from "../../domain/week/routine";
import { daysThisWeek } from "../../domain/week/week";
import { countedWorkouts, readTraining } from "../session/history";
import * as copy from "./copy";

/**
 * FB-100: the lower part of the calendar card on Home. "X of Y days this week", one dot per day of the target,
 * and until the week is done the next good day (FB-058). No fixed days, and never anything about days that went by.
 */
export function WeekCount(props: { profile: Profile }) {
  const workouts = useLiveQuery<string[] | null>(async () => countedWorkouts(await readTraining(props.profile.id)), null);
  const now = new Date();
  const target = () => props.profile.sessions_per_week;
  const done = () => daysThisWeek(workouts() ?? [], now);
  const line = () => {
    if (done() >= target()) return copy.daysDone;
    const inDays = nextGoodDay(workouts() ?? [], now);
    return copy.nextGoodDay(inDays, DAY_NAMES_LONG[(dayIndex(now) + inDays) % 7]!);
  };

  return (
    <Show when={workouts() !== null}>
      <div class="mx-2 mt-2 flex flex-col gap-2 border-t border-base-300 pt-3 pb-1" role="group" aria-label="Workout days">
        <p class="font-semibold">{copy.weekProgress(done(), target())}</p>
        <div class="flex gap-1.5" aria-hidden="true">
          <For each={Array.from({ length: target() }, (_, i) => i)}>
            {(i) => <span class={`h-3 flex-1 rounded-full ${i < done() ? "bg-success" : "bg-base-300"}`} />}
          </For>
        </div>
        <p class="text-sm opacity-70">{line()}</p>
      </div>
    </Show>
  );
}
