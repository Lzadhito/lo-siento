import { For, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { lastWeekBelowTarget, reached } from "../../domain/consistency/consistency";
import { PATH_STEPS } from "../../domain/constants";
import * as questCopy from "../quest/copy";
import { questOf } from "../quest/data";
import { NextStop, StrengthOffer } from "../quest/NextStop";
import { openSession } from "../session/history";
import { currentTimer } from "../walk/WalkPanel";
import * as walkCopy from "../walk/copy";
import { claimReward, type MilestoneType } from "./actions";
import * as copy from "./copy";
import { readProgress, type Progress } from "./data";

/**
 * Home's one place to start: this week's count, the next stop on the road (FB-078), the start button and the short version (FB-059). A reward that was
 * reached sits above it. A running walk or an unfinished session resumes straight away, so then there is no short
 * version; otherwise /today comes first, where the person picks what to do (FB-056).
 */
export function StartCard(props: { profile: Profile }) {
  const data = useLiveQuery<Progress | null>(() => readProgress(props.profile), null);
  const walking = currentTimer(props.profile.id) !== null;
  return (
    <Show when={data()}>
      {(d) => {
        const quest = () => questOf(d().training);
        const thisWeek = () => d().weeks.at(-1)!;
        const fresh = () => lastWeekBelowTarget(d().weeks) && thisWeek().count === 0;
        const due = () =>
          d().rewards.filter((r) => !r.claimed_at && reached({ type: r.milestone_type as MilestoneType, value: r.milestone_value }, d()));
        const open = () => !!openSession(d().training);
        const resuming = () => walking || open();
        const first = () => d().training.sessions.length === 0;
        // After a quiet week the short version leads, so it gets the gold button.
        const shortLeads = () => fresh() && !resuming();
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
            <div class="card bg-base-100 gap-3 p-4" aria-label="This week">
              <div>
                <div class="flex items-baseline justify-between gap-3">
                  <h2 class="text-xl">{copy.weekProgress(thisWeek().count, props.profile.sessions_per_week)}</h2>
                  <p class="shrink-0 text-sm opacity-70">{questCopy.step(quest().path.at, PATH_STEPS)}</p>
                </div>
                <Show when={fresh()}>
                  <p class="mt-1">{copy.freshStart}</p>
                </Show>
              </div>
              <NextStop quest={quest()} rewards={d().rewards} />
              <a href={!walking && open() ? "/session" : "/today"} class={`btn btn-lg w-full ${shortLeads() ? "btn-outline" : "btn-primary"}`}>
                {walking ? walkCopy.resume : open() ? copy.resumeToday : first() ? copy.startFirst : copy.startToday}
              </a>
              <Show when={!resuming()}>
                <a href="/today?short=1" class={`btn home-short w-full ${shortLeads() ? "btn-primary" : "btn-outline"}`}>
                  {copy.shortOffer}
                </a>
              </Show>
              <StrengthOffer profileId={props.profile.id} quest={quest()} />
            </div>
          </>
        );
      }}
    </Show>
  );
}
