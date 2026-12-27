import { createSignal, For, Show } from "solid-js";
import type { Profile, WeekPlan } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { DAY_NAMES, DAY_NAMES_LONG, dayIndex, plannedToday, toggleDay, upcomingDays } from "../../domain/week/plan";
import { routineHint, type RoutineHint } from "../../domain/week/routine";
import { countedWorkouts, readTraining } from "../session/history";
import * as copy from "./copy";
import { readWeekPlan, saveWeekPlan } from "./weekPlan";

/** FB-006: optional, the lower part of the calendar card on Home (FB-059). Pick the days you mean to go this week; change it any time. Never mentions past days. */
export function WeekPlanSection(props: { profile: Profile }) {
  const plan = useLiveQuery<WeekPlan | null | undefined>(() => readWeekPlan(props.profile), undefined);
  const [editing, setEditing] = createSignal(false);
  const days = () => plan()?.days ?? [];
  const now = new Date();

  // No planned days: suggest the next good day, or the days this person already tends to use (FB-058).
  const hint = useLiveQuery<RoutineHint | null>(
    async () => routineHint(countedWorkouts(await readTraining(props.profile.id)), props.profile.sessions_per_week, now),
    null,
  );
  const ownDays = (h: RoutineHint) => (h.kind === "days" ? h.days : null);
  const hintText = (h: RoutineHint) =>
    h.kind === "days" ? copy.ownDays(h.days.map((d) => DAY_NAMES[d]!).join(" and ")) : copy.nextGoodDay(h.inDays, DAY_NAMES_LONG[(dayIndex(now) + h.inDays) % 7]!);

  const toggle = (d: number) => void saveWeekPlan(props.profile, toggleDay(days(), d));

  return (
    <Show when={plan() !== undefined}>
      <div class="mx-2 mt-2 flex flex-col border-t border-base-300 pt-3 pb-1" role="group" aria-label="Week plan">
        <Show
          when={editing()}
          fallback={
            <Show
              when={days().length > 0}
              fallback={
                <>
                  <p class="font-semibold">{copy.noPlanTitle}</p>
                  <Show when={hint()}>
                    {(h) => (
                      <>
                        <p class="text-sm opacity-70">{hintText(h())}</p>
                        <Show when={ownDays(h())}>
                          {(own) => (
                            <button type="button" class="btn btn-primary mt-3 w-full" onClick={() => void saveWeekPlan(props.profile, own())}>
                              {copy.useOwnDays}
                            </button>
                          )}
                        </Show>
                      </>
                    )}
                  </Show>
                  <button type="button" class="btn btn-ghost btn-sm mt-1 -ml-2.5 self-start" onClick={() => setEditing(true)}>
                    {copy.planOffer}
                  </button>
                </>
              }
            >
              <p class="font-semibold">{plannedToday(days(), now) ? copy.planToday : copy.planHeader}</p>
              <p class="text-sm opacity-70">{copy.planDays(...upcomingDays(days(), now).map((d) => DAY_NAMES[d]!))}</p>
              <button type="button" class="btn btn-ghost btn-sm mt-1 -ml-2.5 self-start" onClick={() => setEditing(true)}>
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
