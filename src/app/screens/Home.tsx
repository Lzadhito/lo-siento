import { MainTabs } from "../MainTabs";
import { Show } from "solid-js";
import { useProfile } from "../../features/profile/profileStore";
import { LowEnergyCard } from "../../features/safety/LowEnergyCard";
import { CalendarCard } from "../../features/progress/CalendarCard";
import { StartCard } from "../../features/progress/StartCard";
import { SkillCard } from "../../features/skill/SkillCard";
import { ClassToast } from "../../features/classes/ClassToast";
import { FriendsCard } from "../../features/friends/FriendsCard";
import { HomeRoad } from "../../features/quest/HomeRoad";
import { PendingReminderCard } from "../../features/notify/PendingReminderCard";

/**
 * FB-078: Home goes on where onboarding ends. The road to the castle comes first, with the start card on its grass;
 * friends, the calendar and the week plan follow on a plain page. Progress is on Profile (FB-053).
 */
export function Home() {
  const { profile } = useProfile();
  return (
    <>
      <section class="home-land">
        <div class="flex flex-col gap-4 p-4 pb-1.5">
          <h1 class="text-2xl font-bold">Side Quest</h1>
          <MainTabs />
          <ClassToast />
          <Show when={profile()}>{(p) => <LowEnergyCard profile={p()} />}</Show>
        </div>
        <Show when={profile()}>
          {(p) => (
            <>
              <HomeRoad profile={p()} />
              <div class="home-grass flex flex-col gap-4 px-4 pb-6">
                <StartCard profile={p()} />
                <SkillCard profile={p()} />
              </div>
            </>
          )}
        </Show>
      </section>
      <section class="home-page flex flex-col gap-4 p-4">
        <Show when={profile()}>
          {(p) => (
            <>
              <FriendsCard />
              <CalendarCard profile={p()} />
              <PendingReminderCard />
            </>
          )}
        </Show>
      </section>
    </>
  );
}
