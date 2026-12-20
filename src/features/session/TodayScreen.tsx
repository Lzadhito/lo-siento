import { createSignal, Show } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { saveCheckin, type Baseline } from "../progress/actions";
import { baselineQuestions, resumeToday, steadyLines } from "../progress/copy";
import { EverydayStrengthCard } from "../progress/ProgressCards";
import { PreSessionCheck, type CheckResult } from "../safety/PreSessionCheck";
import { DangerStop } from "../safety/DangerStop";
import { useProfile } from "../profile/profileStore";
import { hasScreening, openSession, readTraining, type Training } from "./history";
import { beginSession } from "./begin";
import { buildToday } from "./plan";

const keys = Object.keys(baselineQuestions) as (keyof Baseline)[];

/**
 * FB-023: today's session on its own page. Top to bottom: Everyday strength, the brief, then the safety quick
 * check (it used to be its own page inside /session). One Start session button is fixed at the bottom: it saves
 * the Everyday strength answers (when all four are in), runs the quick check and opens the session.
 * A danger sign stops here instead. `?short=1` is the short version from Home. Home links here.
 */
export function TodayScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const short = () => new URLSearchParams(location.search).get("short") === "1";
  return (
    // Extra bottom padding keeps the last card clear of the fixed button.
    <section class="flex flex-col gap-4 p-4 pb-28">
      <a href="/" class="btn btn-ghost btn-sm self-start px-1">
        ← Home
      </a>
      <Show when={profile()}>{(p) => <TodayBody profile={p()} short={short()} />}</Show>
    </section>
  );
}

function TodayBody(props: { profile: Profile; short: boolean }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const navigate = useNavigate();
  const [answers, setAnswers] = createSignal<Partial<Baseline>>({});
  const complete = () => keys.every((k) => answers()[k] !== undefined);
  const [stopped, setStopped] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  let submitCheck: (() => Promise<void>) | undefined;
  const open = () => (training() ? openSession(training()!) : undefined);
  const isShort = () => (open() ? open()!.variant === "short" : props.short);

  /** The quick check's answers: a danger sign stops here; otherwise the session is saved, then opened. */
  const onChecked = async (r: CheckResult) => {
    if (r.danger) return void setStopped(true);
    const t = buildToday({ profile: props.profile, training: training()!, now: new Date().toISOString(), lowEnergy: r.lowEnergy, knee: "none", short: isShort() });
    await beginSession(props.profile, t.template, r, isShort());
    navigate("/session");
  };

  // One button for all: Everyday strength is saved only when all four answers are in; otherwise it is skipped.
  const start = async () => {
    setBusy(true);
    try {
      if (complete()) await saveCheckin(props.profile, answers() as Baseline);
      if (open() || !submitCheck) return navigate("/session");
      await submitCheck();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Show when={!stopped()} fallback={<DangerStop />}>
      <h1 class="text-2xl font-bold">{isShort() ? "Short session" : "Today's session"}</h1>
      <EverydayStrengthCard profile={props.profile} answers={answers()} onAnswer={(k, v) => setAnswers({ ...answers(), [k]: v })} />
      <Show when={training()}>
        {(t) => {
          const today = () => buildToday({ profile: props.profile, training: t(), now: new Date().toISOString(), lowEnergy: false, knee: "none", short: isShort() });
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
                <p class="text-sm opacity-70">
                  {isShort() ? "About 30 minutes" : "About 50 minutes"}. {today().sets} sets each.
                </p>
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
              <Show when={!openSession(t())}>
                <PreSessionCheck firstTime={!hasScreening(t())} profile={props.profile} onDone={onChecked} bind={(f) => (submitCheck = f)} />
              </Show>
              {/* Fixed above the bottom-right corner, where Netlify's free plan shows its badge. */}
              <div class="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 px-4 pb-2">
                <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void start()}>
                  {openSession(t()) ? resumeToday : "Start session"}
                </button>
              </div>
            </Show>
          );
        }}
      </Show>
    </Show>
  );
}
