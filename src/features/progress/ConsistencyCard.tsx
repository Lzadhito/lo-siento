import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { lastWeekBelowTarget, mapWeeks, reached, weekStreak } from "../../domain/consistency/consistency";
import { claimReward, type MilestoneType } from "./actions";
import * as copy from "./copy";
import { readProgress, type Progress } from "./data";

const weekLabel = (monday: string) => new Date(`${monday}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** On Home: a reward that was reached, this week, and the short version. The rest of the progress is on Profile (FB-053). */
export function ThisWeekCard(props: { profile: Profile }) {
  const data = useLiveQuery<Progress | null>(() => readProgress(props.profile), null);
  return (
    <Show when={data()}>
      {(d) => {
        const thisWeek = () => d().weeks.at(-1)!;
        const fresh = () => lastWeekBelowTarget(d().weeks) && thisWeek().count === 0;
        const due = () =>
          d().rewards.filter((r) => !r.claimed_at && reached({ type: r.milestone_type as MilestoneType, value: r.milestone_value }, d()));
        return (
          <>
            <For each={due()}>
              {(r) => (
                <div class="alert alert-success alert-soft text-base-content flex flex-col items-start" role="status" aria-label="Reward">
                  <p class="text-sm">{copy.rewardReached}</p>
                  <p class="text-lg font-bold">{r.text}</p>
                  <button type="button" class="btn btn-sm" onClick={() => void claimReward(r)}>
                    Claimed
                  </button>
                </div>
              )}
            </For>
            <div class="card bg-base-200 p-4" aria-label="This week">
              <p class="text-xl font-bold">{copy.weekProgress(thisWeek().count, props.profile.sessions_per_week)}</p>
              <Show when={fresh()}>
                <p class="mt-1">{copy.freshStart}</p>
              </Show>
              <a href="/today?short=1" class={`btn home-short mt-3 w-full ${fresh() ? "btn-primary" : "btn-outline"}`}>
                {copy.shortOffer}
              </a>
            </div>
          </>
        );
      }}
    </Show>
  );
}

/** F20 on Profile: the map of complete weeks, the streak in weeks and the total. */
export function ConsistencyCard(props: { data: Progress }) {
  return (
    <div class="card bg-base-200 p-4" aria-label="Consistency">
      <p class="text-xl font-bold">{copy.totalSessions(props.data.sessions)}</p>
      <div class="mt-3 grid grid-cols-12 gap-1" role="list" aria-label="Recent weeks">
        <For each={mapWeeks(props.data.weeks, new Date())}>
          {(w) => (
            <div
              role="listitem"
              aria-label={`Week of ${weekLabel(w.week)}: ${w.count} sessions${w.complete ? ", complete" : ""}`}
              class={`week-chip h-6 rounded ${w.complete ? "week-chip-full bg-primary" : w.count > 0 ? "week-chip-part bg-primary/30" : "bg-base-300"}`}
            />
          )}
        </For>
      </div>
      <p class="mt-2 text-sm">{copy.streak(weekStreak(props.data.weeks))}</p>
    </div>
  );
}
