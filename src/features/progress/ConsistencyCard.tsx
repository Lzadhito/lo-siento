import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { lastWeekBelowTarget, mapWeeks, reached, weekStreak } from "../../domain/consistency/consistency";
import { claimReward, type MilestoneType } from "./actions";
import * as copy from "./copy";
import { readProgress, type Progress } from "./data";

const weekLabel = (monday: string) => new Date(`${monday}T00:00:00Z`).toLocaleDateString("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });

/** F20 + F21 on Home: this week, the map of complete weeks, streak in weeks, total, short version. */
export function ConsistencyCard(props: { profile: Profile }) {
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
            <div class="card bg-base-200 p-4" aria-label="Consistency">
              <div class="flex items-baseline justify-between">
                <p class="text-xl font-bold">{copy.weekProgress(thisWeek().count, props.profile.sessions_per_week)}</p>
                <p class="text-sm opacity-70">{copy.totalSessions(d().sessions)}</p>
              </div>
              <div class="mt-3 grid grid-cols-12 gap-1" role="list" aria-label="Recent weeks">
                <For each={mapWeeks(d().weeks, new Date())}>
                  {(w) => (
                    <div
                      role="listitem"
                      aria-label={`Week of ${weekLabel(w.week)}: ${w.count} sessions${w.complete ? ", complete" : ""}`}
                      class={`week-chip h-6 rounded ${w.complete ? "week-chip-full bg-primary" : w.count > 0 ? "week-chip-part bg-primary/30" : "bg-base-300"}`}
                    />
                  )}
                </For>
              </div>
              <p class="mt-2 text-sm">{copy.streak(weekStreak(d().weeks))}</p>
              <Show when={fresh()}>
                <p class="mt-2">{copy.freshStart}</p>
              </Show>
              <a href="/today?short=1" class={`btn home-short mt-3 w-full ${fresh() ? "btn-primary btn-lg" : "btn-outline"}`}>
                {copy.shortOffer}
              </a>
            </div>
          </>
        );
      }}
    </Show>
  );
}
