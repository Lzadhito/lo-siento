import { MainTabs } from "../MainTabs";
import { Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { useProfile } from "../../features/profile/profileStore";
import { openSession, readTraining, type Training } from "../../features/session/history";
import { LowEnergyCard } from "../../features/safety/LowEnergyCard";
import { CalendarCard } from "../../features/progress/CalendarCard";
import { ThisWeekCard } from "../../features/progress/ConsistencyCard";
import { WeekPlanCard } from "../../features/progress/WeekPlanCard";
import { ClassToast } from "../../features/classes/ClassToast";
import { FriendsCard } from "../../features/friends/FriendsCard";
import { currentTimer } from "../../features/walk/WalkPanel";
import * as walkCopy from "../../features/walk/copy";
import { QuestCard } from "../../features/quest/QuestCard";
import * as copy from "../../features/progress/copy";
import { PendingReminderCard } from "../../features/notify/PendingReminderCard";

/** The training side of Home: calendar, the start button, the week plan and this week. Progress is on Profile (FB-053). */
export function Home() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Side Quest</h1>
      <MainTabs />
      <ClassToast />
      <Show when={profile()}>
        {(p) => (
          <>
            <LowEnergyCard profile={p()} />
            <FriendsCard />
            <CalendarCard profile={p()} />
            <PendingReminderCard />
            <StartButton profile={p()} />
            <QuestCard profile={p()} />
            <WeekPlanCard profile={p()} />
            <ThisWeekCard profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}

/** A running walk or an unfinished session resumes straight away; otherwise /today comes first, where the person picks what to do (FB-056). */
function StartButton(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const walking = currentTimer(props.profile.id) !== null;
  const open = () => !!training() && !!openSession(training()!);
  // Onboarding ends here: until the first session exists, the button sits in a small welcome card.
  const first = () => training()?.sessions.length === 0;
  const button = () => (
    <a href={!walking && open() ? "/session" : "/today"} class="btn btn-primary btn-lg w-full">
      {walking ? walkCopy.resume : open() ? copy.resumeToday : first() ? copy.startFirst : copy.startToday}
    </a>
  );
  return (
    <Show when={first()} fallback={button()}>
      <div class="card bg-base-200 gap-3 p-4" aria-label="First session">
        <p class="font-semibold">{copy.firstSessionTitle}</p>
        <p class="text-sm opacity-70">{copy.firstSessionBody}</p>
        {button()}
      </div>
    </Show>
  );
}
