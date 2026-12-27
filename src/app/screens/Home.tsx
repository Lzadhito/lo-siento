import { MainTabs } from "../MainTabs";
import { Show } from "solid-js";
import { useProfile } from "../../features/profile/profileStore";
import { LowEnergyCard } from "../../features/safety/LowEnergyCard";
import { CalendarCard } from "../../features/progress/CalendarCard";
import { StartCard } from "../../features/progress/StartCard";
import { ClassToast } from "../../features/classes/ClassToast";
import { FriendsCard } from "../../features/friends/FriendsCard";
import { QuestCard } from "../../features/quest/QuestCard";
import { PendingReminderCard } from "../../features/notify/PendingReminderCard";

/** The training side of Home: calendar with the week plan, and the start card with this week's count. Progress is on Profile (FB-053). */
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
            <StartCard profile={p()} />
            <QuestCard profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}
