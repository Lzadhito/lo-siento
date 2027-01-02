import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { DAY_NAMES, toggleDay } from "../../domain/week/plan";
import { readReminderDays, saveWeekPlan } from "../progress/weekPlan";
import * as copy from "./copy";

/** FB-100: the days for reminders, set here instead of on Home. They repeat every week until changed. */
export function ReminderDays(props: { profile: Profile }) {
  const days = useLiveQuery<number[] | null>(() => readReminderDays(props.profile), null);
  const toggle = (d: number) => void saveWeekPlan(props.profile, toggleDay(days() ?? [], d));

  return (
    <Show when={days()}>
      {(picked) => (
        <div class="flex flex-col gap-1">
          <span class="text-sm font-medium">{copy.remindDays}</span>
          <div class="grid grid-cols-7 gap-1" role="group" aria-label={copy.remindDays}>
            <For each={DAY_NAMES}>
              {(name, i) => (
                <button
                  type="button"
                  class={`btn btn-sm px-0 ${picked().includes(i()) ? "btn-primary" : "btn-outline"}`}
                  aria-pressed={String(picked().includes(i())) as "true" | "false"}
                  onClick={() => toggle(i())}
                >
                  {name}
                </button>
              )}
            </For>
          </div>
          <Show when={picked().length === 0}>
            <span class="text-sm">{copy.noDays}</span>
          </Show>
        </div>
      )}
    </Show>
  );
}
