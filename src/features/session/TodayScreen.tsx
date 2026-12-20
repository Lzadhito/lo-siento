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
import { focusSessions } from "../../content";
import { focusForToday } from "../../domain/session/session";
import { kneeStatus } from "../../domain/safety/safety";
import { kneeChecks } from "./history";
import { sessionName } from "../progress/copy";
import { PageTitle } from "../../app/PageTitle";

const keys = Object.keys(baselineQuestions) as (keyof Baseline)[];

/**
 * FB-023: today's session on its own page. Top to bottom: the picker, the brief, then one quick check card
 * (safety chips, with the optional Everyday strength folded inside). One Start session button is fixed at the bottom: it saves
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
  /** FB-024: the picked focus session; null is the recommended A or B. An open session keeps its own. */
  const [picked, setPicked] = createSignal<string | null>(null);
  const focus = () => (open() ? (open()!.focus ?? null) : picked());

  /** The quick check's answers: a danger sign stops here; otherwise the session is saved, then opened. */
  const onChecked = async (r: CheckResult) => {
    if (r.danger) return void setStopped(true);
    // A knee answer that says stop legs turns a Legs & glutes pick into Upper body for today (RULES.md "Knees").
    const checks = kneeChecks(training()!);
    const knee = kneeStatus(r.knee, checks.at(-1)?.score ?? null);
    const f = focusForToday(picked(), knee);
    const t = buildToday({ profile: props.profile, training: training()!, now: new Date().toISOString(), lowEnergy: r.lowEnergy, knee: "none", short: isShort(), focus: f });
    await beginSession(props.profile, t.template, r, isShort(), t.focus?.id ?? null);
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
      <PageTitle>{isShort() ? "Short session" : "Today's session"}</PageTitle>
      {/* FB-024: the pick comes first, so the brief below already shows the chosen session. */}
      <Show when={training() && props.profile.tier && !open() ? training() : undefined}>
        {(t) => (
          <SessionPicker
            recommended={buildToday({ profile: props.profile, training: t(), now: new Date().toISOString(), lowEnergy: false, knee: "none" }).template}
            picked={picked()}
            onPick={setPicked}
          />
        )}
      </Show>
      <Show when={training()}>
        {(t) => {
          const today = () => buildToday({ profile: props.profile, training: t(), now: new Date().toISOString(), lowEnergy: false, knee: "none", short: isShort(), focus: focus() });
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
                <h2 class="text-xl font-bold" data-testid="brief-title">{sessionName(today())}</h2>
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
                {/* One card: the safety check, with the optional Everyday strength folded inside. */}
                <PreSessionCheck firstTime={!hasScreening(t())} profile={props.profile} onDone={onChecked} bind={(f) => (submitCheck = f)}>
                  <EverydayStrengthCard embedded profile={props.profile} answers={answers()} onAnswer={(k, v) => setAnswers({ ...answers(), [k]: v })} />
                </PreSessionCheck>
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

/**
 * FB-024: pick today's session before starting. Recommended (the next A or B) is selected by default; the
 * ready-made focus sessions come from src/content/focus-sessions.ts. Radio rows, big enough for one thumb.
 */
function SessionPicker(props: { recommended: string; picked: string | null; onPick: (id: string | null) => void }) {
  const choices = () => [
    { id: null, name: `Recommended: Session ${props.recommended}`, why: "Your next full-body session" },
    ...focusSessions.map((f) => ({ id: f.id as string | null, name: f.name, why: f.why })),
  ];
  return (
    <fieldset class="card bg-base-200 p-4" data-testid="session-picker">
      <legend class="sr-only">Pick your session</legend>
      <h2 class="text-xl font-bold">Pick your session</h2>
      <p class="text-sm opacity-70">Go with the recommendation, or pick a focus for today.</p>
      <div class="mt-3 flex flex-col gap-1">
        {choices().map((c) => (
          <label class="flex min-h-14 cursor-pointer items-center gap-3 rounded-box px-3 py-2 has-[:checked]:bg-primary/15">
            <input
              type="radio"
              name="session-focus"
              class="radio radio-primary"
              checked={props.picked === c.id}
              onChange={() => props.onPick(c.id)}
            />
            <span>
              <strong class="block">{c.name}</strong>
              <span class="block text-sm opacity-70">{c.why}</span>
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}
