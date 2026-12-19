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
import { AchievementsCard } from "../../features/achievements/AchievementsCard";
import * as copy from "../../features/progress/copy";

/** FB-023: Home and Progress in one page. Calendar first, then the start button, then consistency, rewards, load and summary. */
export function Home() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Lo Siento</h1>
      <MainTabs />
      <Show when={profile()}>
        {(p) => (
          <>
            <LowEnergyCard profile={p()} />
            <CalendarCard profile={p()} />
            <StartButton profile={p()} />
            <ConsistencyCard profile={p()} />
            <AchievementsCard profile={p()} />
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
  return (
    <a href={open() ? "/session" : "/today"} class="btn btn-primary btn-lg w-full">
      {open() ? copy.resumeToday : copy.startToday}
    </a>
  );
}
