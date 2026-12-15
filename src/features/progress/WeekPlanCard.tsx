import { createSignal, For, Show } from "solid-js";
import type { Profile, WeekPlan } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { DAY_NAMES, plannedToday, toggleDay, upcomingDays } from "../../domain/week/plan";
import * as copy from "./copy";
import { readWeekPlan, saveWeekPlan } from "./weekPlan";

/** FB-006: optional. Pick the days you mean to go this week; change it any time. Never mentions past days. */
export function WeekPlanCard(props: { profile: Profile }) {
  const plan = useLiveQuery<WeekPlan | null | undefined>(() => readWeekPlan(props.profile), undefined);
  const [editing, setEditing] = createSignal(false);
  const days = () => plan()?.days ?? [];
  const now = new Date();

  const toggle = (d: number) => void saveWeekPlan(props.profile, toggleDay(days(), d));

  return (
    <Show when={plan() !== undefined}>
      <div class="card bg-base-200 p-4" aria-label="Week plan">
        <Show
          when={editing()}
          fallback={
            <Show
              when={days().length > 0}
              fallback={
                <button type="button" class="btn btn-ghost justify-start px-0" onClick={() => setEditing(true)}>
                  {copy.planOffer}
                </button>
              }
            >
              <p class="font-semibold">{plannedToday(days(), now) ? copy.planToday : copy.planHeader}</p>
              <p class="text-sm opacity-70">{copy.planDays(...upcomingDays(days(), now).map((d) => DAY_NAMES[d]!))}</p>
              <button type="button" class="btn btn-ghost btn-sm mt-1 self-start px-0" onClick={() => setEditing(true)}>
                Change plan
              </button>
            </Show>
          }
        >
          <p class="font-semibold">{copy.planHeader}</p>
          <p class="text-sm opacity-70">{copy.planHint(props.profile.sessions_per_week)}</p>
          <div class="mt-3 grid grid-cols-7 gap-1" role="group" aria-label="Days">
            <For each={DAY_NAMES}>
              {(name, i) => (
                <button
                  type="button"
                  class={`btn btn-sm px-0 ${days().includes(i()) ? "btn-primary" : "btn-outline"}`}
                  aria-pressed={String(days().includes(i())) as "true" | "false"}
                  onClick={() => toggle(i())}
                >
                  {name}
                </button>
              )}
            </For>
          </div>
          <button type="button" class="btn btn-primary btn-lg mt-3 w-full" onClick={() => setEditing(false)}>
            Done
          </button>
        </Show>
      </div>
    </Show>
  );
}
