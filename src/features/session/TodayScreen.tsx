import { createSignal, Show } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { saveCheckin, type Baseline } from "../progress/actions";
import { baselineQuestions, resumeToday, steadyLines } from "../progress/copy";
import { EverydayStrengthCard } from "../progress/ProgressCards";
import { WeekPlanCard } from "../progress/WeekPlanCard";
import { useProfile } from "../profile/profileStore";
import { openSession, readTraining, type Training } from "./history";
import { buildToday } from "./plan";

const keys = Object.keys(baselineQuestions) as (keyof Baseline)[];

/**
 * FB-023: today's session on its own page. Top to bottom: the week plan, the quick check (Everyday strength),
 * the brief. One Start session button is fixed at the bottom: it saves the quick-check answers (when all four
 * are in) and opens the session. Home links here.
 */
export function TodayScreen() {
  const { profile } = useProfile();
  return (
    // Extra bottom padding keeps the last card clear of the fixed button and the dock.
    <section class="flex flex-col gap-4 p-4 pb-28">
      <a href="/" class="btn btn-ghost btn-sm self-start px-1">
        ← Home
      </a>
      <h1 class="text-2xl font-bold">Today's session</h1>
      <Show when={profile()}>{(p) => <TodayBody profile={p()} />}</Show>
    </section>
  );
}

function TodayBody(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const navigate = useNavigate();
  const [answers, setAnswers] = createSignal<Partial<Baseline>>({});
  const complete = () => keys.every((k) => answers()[k] !== undefined);

  // One button for both: the quick check is saved only when all four answers are in; otherwise it is skipped.
  const start = async () => {
    if (complete()) await saveCheckin(props.profile, answers() as Baseline);
    navigate("/session");
  };

  return (
    <>
      <WeekPlanCard profile={props.profile} />
      <EverydayStrengthCard profile={props.profile} answers={answers()} onAnswer={(k, v) => setAnswers({ ...answers(), [k]: v })} />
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
              </div>
              {/* Fixed just above the nav pill (4rem tall, 0.75rem up, plus the safe area). */}
              <div class="fixed inset-x-0 bottom-[calc(4.75rem+env(safe-area-inset-bottom))] z-10 px-4 pb-2">
                <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => void start()}>
                  {openSession(t()) ? resumeToday : "Start session"}
                </button>
              </div>
            </Show>
          );
        }}
      </Show>
    </>
  );
}
