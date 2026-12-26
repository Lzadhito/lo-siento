import { MainTabs } from "../MainTabs";
import { Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { useProfile } from "../../features/profile/profileStore";
import { openSession, readTraining, type Training } from "../../features/session/history";
import { LowEnergyCard } from "../../features/safety/LowEnergyCard";
import { CalendarCard } from "../../features/progress/CalendarCard";
import { ConsistencyCard } from "../../features/progress/ConsistencyCard";
import { ProgressCards } from "../../features/progress/ProgressCards";
import { WeekPlanCard } from "../../features/progress/WeekPlanCard";
import { ClassToast } from "../../features/classes/ClassToast";
import { WalkButton } from "../../features/walk/WalkButton";
import { QuestCard } from "../../features/quest/QuestCard";
import * as copy from "../../features/progress/copy";
import { PendingReminderCard } from "../../features/notify/PendingReminderCard";

/** FB-023: Home and Progress in one page. Calendar first, then the start button, the week plan, consistency, load and summary. */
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
            <CalendarCard profile={p()} />
            <PendingReminderCard />
            <StartButton profile={p()} />
            <WalkButton profile={p()} />
            <QuestCard profile={p()} />
            <WeekPlanCard profile={p()} />
            <ConsistencyCard profile={p()} />
            <ProgressCards profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}

/** An unfinished session resumes straight away; otherwise the brief on /today comes first. */
function StartButton(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const open = () => !!training() && !!openSession(training()!);
  // Onboarding ends here: until the first session exists, the button sits in a small welcome card.
  const first = () => training()?.sessions.length === 0;
  const button = () => (
    <a href={open() ? "/session" : "/today"} class="btn btn-primary btn-lg w-full">
      {open() ? copy.resumeToday : first() ? copy.startFirst : copy.startToday}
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
