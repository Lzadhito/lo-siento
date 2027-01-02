import { For, Show } from "solid-js";
import { wantsGym } from "../../content";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { lastWeekBelowTarget, reached } from "../../domain/consistency/consistency";
import { sessionsOn } from "../../domain/week/calendar";
import { daysThisWeek, localDate } from "../../domain/week/week";
import { PATH_STEPS } from "../../domain/constants";
import * as questCopy from "../quest/copy";
import { questOf } from "../quest/data";
import { NextStop, StrengthOffer } from "../quest/NextStop";
import { countedWorkouts, finishedSessions, openSession } from "../session/history";
import { currentTimer } from "../walk/WalkPanel";
import * as walkCopy from "../walk/copy";
import { claimReward, type MilestoneType } from "./actions";
import * as copy from "./copy";
import { StartButtons } from "./StartButtons";
import { readProgress, type Progress } from "./data";

/**
 * Home's one place to start: this week's count, the next stop on the road (FB-078), the start button and the short version (FB-059). A reward that was
 * reached sits above it. A running walk or an unfinished session resumes straight away, so then there is no short
 * version; otherwise StartButtons offers what the person came for (FB-077).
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
        const doneToday = () => sessionsOn(finishedSessions(d().training).map((s) => s.finished_at!), localDate(new Date())) > 0;
        const gym = () => wantsGym(props.profile.side_quests);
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
                  <h2 class="text-xl">{copy.weekProgress(daysThisWeek(countedWorkouts(d().training), new Date()), props.profile.sessions_per_week)}</h2>
                  <p class="shrink-0 text-sm opacity-70">{questCopy.step(quest().path.at, PATH_STEPS)}</p>
                </div>
                <Show when={fresh()}>
                  <p class="mt-1">{gym() ? copy.freshStart : copy.freshSports}</p>
                </Show>
              </div>
              <NextStop quest={quest()} rewards={d().rewards} />
              <Show
                when={resuming()}
                fallback={<StartButtons profile={props.profile} first={first()} shortLeads={fresh()} doneToday={doneToday()} />}
              >
                <a href={!walking && open() ? "/session" : "/today"} class="btn btn-lg btn-primary w-full">
                  {walking ? walkCopy.resume : copy.resumeToday}
                </a>
              </Show>
              <Show when={gym()}>
                <StrengthOffer profileId={props.profile.id} quest={quest()} />
              </Show>
            </div>
          </>
        );
      }}
    </Show>
  );
}
