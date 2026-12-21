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
import { PageTitle } from "../../app/PageTitle";
import { SessionCarousel } from "./SessionCarousel";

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
    // A knee answer that says stop legs turns a Legs & glutes pick into Upper body for today (RULES.md "Knees");
    // a hurt hand turns Upper body or Chest into Legs & glutes.
    const checks = kneeChecks(training()!);
    const knee = kneeStatus(r.knee, checks.at(-1)?.score ?? null);
    const f = focusForToday(picked(), knee, r.hand !== "none");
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
              {/* FB-024 + feedback 20 Dec: the pick is a tab row inside the brief card; the title is the pick's name. */}
              <section class="card bg-base-200 p-4" data-testid="session-card" aria-labelledby="brief-title">
                <Show when={!open()}>
                  <SessionTabs picked={picked()} onPick={setPicked} />
                </Show>
                <h2 id="brief-title" class="text-xl font-bold" data-testid="brief-title">{pickName(today().focus)}</h2>
                <p class="text-sm opacity-70">
                  {pickWhy(today().focus)} {isShort() ? "About 30 minutes" : "About 50 minutes"}, {today().sets} sets each.
                </p>
                <p class="mt-1 text-sm" data-testid="steady-line">{lineOfTheDay(steadyLines, new Date())}</p>
                {/* Carousel: one slide per exercise, each with its moving photo. */}
                <div class="mt-3">
                  <SessionCarousel items={today().items} />
                </div>
              </section>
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

const recommended = { name: "Recommended", why: "Your next full-body session." };
/** The card's title: the picked focus, or Recommended (the next A or B; the letter stays internal). */
const pickName = (f: { name: string } | null | undefined) => (f ? f.name : recommended.name);
const pickWhy = (f: { id: string } | null | undefined) => {
  const why = f && focusSessions.find((x) => x.id === f.id)?.why;
  return why ? `${why}.` : recommended.why;
};

/**
 * FB-024: pick today's session before starting, as a row of tabs at the top of the brief card. Recommended is
 * selected by default; the ready-made focus sessions come from src/content/focus-sessions.ts. daisyUI radio tabs
 * (a radio group: one choice, arrow keys move it); the row scrolls sideways on narrow phones.
 */
function SessionTabs(props: { picked: string | null; onPick: (id: string | null) => void }) {
  const choices = [{ id: null as string | null, name: recommended.name }, ...focusSessions.map((f) => ({ id: f.id as string | null, name: f.name }))];
  return (
    <div class="-mx-4 mb-3 overflow-x-auto px-4" data-testid="session-picker">
      <div role="radiogroup" aria-label="Pick your session" class="tabs tabs-box w-max flex-nowrap gap-1">
        {choices.map((c) => (
          <input
            type="radio"
            name="session-focus"
            class="tab min-h-11 whitespace-nowrap"
            aria-label={c.name}
            checked={props.picked === c.id}
            onChange={() => props.onPick(c.id)}
          />
        ))}
      </div>
    </div>
  );
}
