import { Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { useProfile } from "../../features/profile/profileStore";
import { openSession, readTraining, type Training } from "../../features/session/history";
import { buildToday } from "../../features/session/plan";
import { LowEnergyCard } from "../../features/safety/LowEnergyCard";
import { ConsistencyCard } from "../../features/progress/ConsistencyCard";
import { WeekPlanCard } from "../../features/progress/WeekPlanCard";
import { AchievementsCard } from "../../features/achievements/AchievementsCard";
import { steadyLines } from "../../features/progress/copy";
import { lineOfTheDay } from "../../domain/consistency/consistency";

export function Home() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Lo Siento</h1>
      <Show when={profile()}>
        {(p) => (
          <>
            <LowEnergyCard profile={p()} />
            <TodayCard profile={p()} />
            <WeekPlanCard profile={p()} />
            <ConsistencyCard profile={p()} />
            <AchievementsCard profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}

function TodayCard(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  return (
    <Show when={training()}>
      {(t) => {
        const today = () => buildToday({ profile: props.profile, training: t(), now: new Date().toISOString(), lowEnergy: false, knee: "none" });
        return (
          <Show
            when={props.profile.tier}
            fallback={
              <div class="card bg-base-200 p-4">
                <p>Pick your level first, so today's session fits you.</p>
                <a href="/profile" class="btn btn-primary btn-lg mt-3 w-full">
                  Open profile
                </a>
              </div>
            }
          >
            <div class="card bg-base-200 p-4">
              <h2 class="text-xl font-bold">Today: Session {today().template}</h2>
              <p class="text-sm opacity-70">About 50 minutes. {today().sets} sets each.</p>
              <p class="mt-1 text-sm" data-testid="steady-line">{lineOfTheDay(steadyLines, new Date())}</p>
              <ol class="mt-3 flex list-inside list-decimal flex-col gap-2">
                {today().items.map((i) => (
                  <li>
                    <strong>{i.exercise.name}</strong>
                    {i.retryMachine ? <span class="badge badge-info badge-soft badge-sm ml-2">Try finding it again</span> : null}
                    <span class="block pl-5 text-sm opacity-70">{i.exercise.why}</span>
                  </li>
                ))}
              </ol>
              <a href="/session" class="btn btn-primary btn-lg mt-4 w-full">
                {openSession(t()) ? "Resume session" : "Start session"}
              </a>
            </div>
          </Show>
        );
      }}
    </Show>
  );
}
