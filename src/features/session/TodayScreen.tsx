import { Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { EverydayStrengthCard } from "../progress/ProgressCards";
import { WeekPlanCard } from "../progress/WeekPlanCard";
import { steadyLines } from "../progress/copy";
import { useProfile } from "../profile/profileStore";
import { openSession, readTraining, type Training } from "./history";
import { buildToday } from "./plan";

/** FB-023: today's session brief on its own page, with the week plan above it and Everyday strength below. Home links here; "Start session" opens the session. */
export function TodayScreen() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <a href="/" class="btn btn-ghost btn-sm self-start px-1">
        ← Home
      </a>
      <h1 class="text-2xl font-bold">Today's session</h1>
      <Show when={profile()}>
        {(p) => (
          <>
            <WeekPlanCard profile={p()} />
            <TodayBrief profile={p()} />
            <EverydayStrengthCard profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}

function TodayBrief(props: { profile: Profile }) {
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
              <h2 class="text-xl font-bold">Session {today().template}</h2>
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
