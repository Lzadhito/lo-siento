import { createSignal, For, onSettled, Show, untrack } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { lineOfTheDay } from "../../domain/consistency/consistency";
import { saveCheckin, type Baseline } from "../progress/actions";
import { baselineQuestions, resumeToday, steadyLines } from "../progress/copy";
import { EverydayStrengthCard } from "../progress/ProgressCards";
import { allGood, PreSessionCheck, type CheckAnswers } from "../safety/PreSessionCheck";
import { DangerStop } from "../safety/DangerStop";
import { checkNotes } from "../safety/copy";
import { useProfile } from "../profile/profileStore";
import { classSuggestion, daysAgo } from "../../domain/classes/classes";
import { ClassForm } from "../classes/ClassSheet";
import { showClassToast } from "../classes/ClassToast";
import * as classCopy from "../classes/copy";
import { catchUpNote, pickedNote } from "./copy";
import { catchUpAt, finishedSessions, hasScreening, kneeChecks, openSession, pickedNext, readTraining, sessionCheck, type Training } from "./history";
import { saveScreening } from "./actions";
import { beginSession } from "./begin";
import { PackagePicker } from "./PackagePicker";
import { customDays } from "../../content/custom";
import { ShieldPicker } from "./ShieldPicker";
import { partOf, shieldFor } from "../../content/shields";
import { paintingOf } from "../shields/data";
import { buildToday, dayRound, dueInPackage, splitRound } from "./plan";
import { activitiesFor, customPackage, findFocus, findFocusDay, findMove, focusSessions, packageOf, patternFocus, wantsGym, WORKOUT } from "../../content";
import { alertWalk, saveTimer, type Timer } from "../walk/timer";
import { currentTimer, WalkPlan, WalkTimer } from "../walk/WalkPanel";
import { ActivityIcon } from "./ActivityIcon";
import { fittingLabel, focusForToday } from "../../domain/session/session";
import { SPLIT_DAY_MIN_MOVES } from "../../domain/constants";
import { hasDangerSign, kneeFromChip, kneeStatus } from "../../domain/safety/safety";
import { BodyWeightToday, logBodyWeight } from "../body/BodyWeight";
import { PageTitle } from "../../app/PageTitle";
import { SessionCarousel } from "./SessionCarousel";
import { builds } from "../skill/copy";
import { activeSkill, skillRows } from "../skill/data";

const keys = Object.keys(baselineQuestions) as (keyof Baseline)[];

/**
 * FB-023, FB-029: today's session on its own page. Top to bottom: the quick check, body weight (optional),
 * the workout (picker and brief), then the optional Everyday strength. Each quick check tap changes the workout right away: which picks fit, which
 * exercises are on and how many sets. A danger sign takes the workout's place. One Start session button is fixed at
 * the bottom: it saves the Everyday strength answers (when all four are in) and the check, then opens the session.
 * FB-056: the activity picker on top starts on Workout, or on the first pick of a person without the gym (FB-077). A walk gets its length and timer instead, a sport or a class
 * a short form to log it (FB-026). A running walk takes the whole page.
 * `?short=1` is the short version from Home, `?do=walk` opens with an activity picked. Home links here.
 */
export function TodayScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const param = (name: string) => new URLSearchParams(location.search).get(name);
  const short = () => param("short") === "1";
  return (
    // Extra bottom padding keeps the last card clear of the fixed button.
    <section class="flex flex-col gap-4 p-4 pb-28">
      <Show when={profile()}>{(p) => <TodayBody profile={p()} short={short()} start={param("do")} />}</Show>
    </section>
  );
}

function TodayBody(props: { profile: Profile; short: boolean; /** The activity to open with. */ start: string | null }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const navigate = useNavigate();
  const skillQuests = useLiveQuery(() => skillRows(props.profile.id), []);
  /** FB-088: the moves that build the skill being trained, until it is unlocked. */
  const questMarks = (t: Training) => {
    const a = activeSkill(skillQuests(), t);
    return a && !a.progress.unlocked ? { ids: a.quest.builds as readonly string[], what: a.quest.short } : null;
  };
  const [timer, setTimerState] = createSignal<Timer | null>(currentTimer(props.profile.id));
  const setTimer = (t: Timer | null) => {
    saveTimer(props.profile.id, t);
    alertWalk(t);
    setTimerState(t);
  };
  // After a reload the walk goes on, and so do its alerts.
  alertWalk(untrack(timer));
  /** FB-077: the person's own picks lead, and without the gym among them Today opens on the first. */
  const activities = () => activitiesFor(props.profile.side_quests);
  const [activity, setActivity] = createSignal(
    untrack(() => activities().find((a) => a.id === props.start)?.id ?? (props.short || wantsGym(props.profile.side_quests) ? WORKOUT : activities()[0]!.id)),
  );
  /** An open gym session is what today is, until it is finished. */
  const doing = () => (open() ? WORKOUT : activity());
  /** A walk, a sport or a class is saved: back to Home, where it shows. */
  const saved = (message: string) => {
    void saveWeight();
    setTimer(null);
    showClassToast(message);
    navigate("/");
  };
  const [answers, setAnswers] = createSignal<Partial<Baseline>>({});
  const complete = () => keys.every((k) => answers()[k] !== undefined);
  const [busy, setBusy] = createSignal(false);
  /** FB-050: today's body weight, saved together with the workout or the class. Null until the person enters one. */
  const [weight, setWeight] = createSignal<number | null>(null);
  const saveWeight = async () => {
    const kg = weight();
    if (kg !== null) await logBodyWeight(props.profile, kg);
  };
  const [checked, setChecked] = createSignal<CheckAnswers>(allGood);
  const open = () => (training() ? openSession(training()!) : undefined);
  const isShort = () => (open() ? open()!.variant === "short" : props.short);
  /** FB-024: the session tapped here; null is the recommended A or B, undefined is no tap yet. An open session keeps its own. */
  const [tapped, setPicked] = createSignal<string | null | undefined>(undefined);
  /** Until one is tapped, the body part picked after the last workout is selected (FB-052). */
  const picked = () => {
    const tap = tapped();
    return tap !== undefined ? tap : (findFocus(training() ? pickedNext(training()!) : null)?.id ?? null);
  };
  /** The quick check as the plan reads it: an open session's saved answers, otherwise the chips tapped so far. */
  const check = (t: Training) => {
    const s = openSession(t);
    if (s) return sessionCheck(t, s);
    const c = checked();
    return {
      knee: kneeStatus(kneeFromChip(c.knee), kneeChecks(t).at(-1)?.score ?? null),
      hand: c.hand ? ("both" as const) : ("none" as const),
      back: c.back,
      lowEnergy: c.lowEnergy,
    };
  };
  const danger = () => !open() && hasDangerSign(checked().danger);
  const pregnant = () => props.profile.is_pregnant_or_breastfeeding;
  /** What a pick turns into with today's check (RULES.md "Knees" and "Hands"). The person's own pick is kept underneath. */
  const fitted = (t: Training, id: string | null) => focusForToday(id, check(t).knee, check(t).hand !== "none", pregnant() || check(t).back, packageOf(id) !== undefined);
  /** A split day with too little left after the quick check waits for another day. */
  const enough = (t: Training, id: string) => {
    if (packageOf(id)?.pkg.way !== "split") return true;
    const day = buildToday({ profile: props.profile, training: t, now: new Date().toISOString(), ...check(t), focus: id });
    return day.items.filter((i) => !i.skipped).length >= SPLIT_DAY_MIN_MOVES;
  };
  const fitsToday = (t: Training, id: string) => fitted(t, id) === id && enough(t, id);
  /** The pick, or the day that takes its place when it doesn't fit today. */
  const inRound = (t: Training, id: string | null) => {
    const round = splitRound(props.profile, t);
    const label = round && Object.keys(round.sessionOf).find((l) => round.pkg.sessions.find((s) => s.id === id)?.muscle === l);
    if (!round || !label || id === null || enough(t, id)) return id;
    const other = fittingLabel(round.labels, round.done, label, (l) => enough(t, round.sessionOf[l]!));
    return other ? round.sessionOf[other]! : id;
  };
  /** The day due today: the round's next one, unless that doesn't fit the quick check. */
  const suggestedLabel = (t: Training) => {
    const round = dayRound(props.profile, t);
    if (!round) return "";
    const id = inRound(t, round.next);
    return partOf(shieldFor(props.profile.workout_package), id ?? "")?.label ?? round.nextLabel;
  };
  /** The session on today: the person's pick, or the recommendation: the package's next one (FB-063) or A and B, which a shorter week can change (FB-039). */
  const chosen = (t: Training) => {
    // A full body split follows its muscle round, so a shorter week doesn't swap in another session.
    const week = picked() || isShort() || splitRound(props.profile, t) ? null : catchUpAt(t, props.profile.sessions_per_week, new Date().toISOString());
    return inRound(t, fitted(t, picked() ?? week?.pick ?? dueInPackage(props.profile, t)));
  };
  const plan = (t: Training) =>
    buildToday({
      profile: props.profile,
      training: t,
      now: new Date().toISOString(),
      ...check(t),
      sessionId: open()?.id,
      short: isShort(),
      focus: open() ? (open()!.focus ?? null) : chosen(t),
    });

  /** FB-026: what rests the body after a recent class. Left out when today's quick check rules that pick out. */
  const afterClass = (t: Training) => {
    const now = new Date();
    const s = classSuggestion(t.classes, finishedSessions(t).at(-1)?.finished_at ?? null, now, check(t).knee === "stop_legs");
    if (!s || (s.pick !== "short" && fitted(t, s.pick) !== s.pick)) return null;
    return {
      text: classCopy.suggestion(s, daysAgo(s.classes[0]!.done_on, now)),
      used: s.pick === "short" ? isShort() : chosen(t) === s.pick,
      use: () => (s.pick === "short" ? navigate("/today?short=1", { replace: true, scroll: false }) : setPicked(s.pick)),
    };
  };

  // One button for all: Everyday strength is saved only when all four answers are in; otherwise it is skipped.
  const start = async () => {
    const t = training();
    if (!t || danger()) return;
    setBusy(true);
    try {
      await saveWeight();
      if (complete()) await saveCheckin(props.profile, answers() as Baseline);
      if (!open()) {
        const c = checked();
        const today = plan(t);
        const shortNow = isShort();
        // Screening answers are saved with no session. A knee row counts toward knee mode.
        if (!hasScreening(t)) await saveScreening(props.profile, { back: c.oldBack, knee: c.oldKnee });
        await beginSession(props.profile, today.template, c, shortNow, today.focus?.id ?? null);
      }
      navigate("/session");
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <PageTitle>{isShort() && doing() === WORKOUT && !timer() ? "Short session" : "Today's session"}</PageTitle>
      <Show when={training()}>
        {(t) => {
          const today = () => plan(t());
          const notes = () => checkNotes({ ...check(t()), kneeMode: today().kneeMode || checked().oldKnee });
          const workout = () => (
            <Show
              when={props.profile.tier}
              fallback={
                <div class="card bg-base-200 p-4">
                  <p>Pick your experience first, so today's session fits you.</p>
                  <a href="/profile?tab=details" class="btn btn-primary btn-lg mt-3 w-full">
                    Open profile
                  </a>
                </div>
              }
            >
              <Show when={!openSession(t())}>
                <PreSessionCheck firstTime={!hasScreening(t())} answers={checked()} onChange={(p) => setChecked((c) => ({ ...c, ...p }))} />
              </Show>
              <Show when={!danger()} fallback={<DangerStop />}>
                <Show when={!openSession(t())}>
                  <BodyWeightToday profile={props.profile} value={weight()} onChange={setWeight} />
                </Show>
                {/* FB-024, FB-072: the title is the pick's name; every choice is behind the Packages button. */}
                <section class="card bg-base-200 p-4" data-testid="session-card" aria-labelledby="brief-title">
                  <Show when={!open() && afterClass(t())}>
                    {(tip) => (
                      <div class="mb-3 flex items-center gap-2 text-sm" data-testid="class-tip">
                        <p class="min-w-0 flex-1">{tip().text}</p>
                        <Show when={!tip().used}>
                          <button type="button" class="btn btn-primary" onClick={() => tip().use()}>
                            Use it
                          </button>
                        </Show>
                      </div>
                    )}
                  </Show>
                  <div class="flex items-start justify-between gap-2">
                    <div class="min-w-0">
                      <h2 id="brief-title" class="text-xl font-bold" data-testid="brief-title">{pickName(today().focus)}</h2>
                      <Show when={packageOf(today().focus?.id)}>
                        {(p) => (
                          <span class="badge badge-primary my-1" data-testid="package-place">
                            {p().pkg.sessions[p().at - 1]!.muscle ?? `${p().at} of ${p().pkg === customPackage ? customDays(props.profile).length : p().pkg.sessions.length}`}
                          </span>
                        )}
                      </Show>
                    </div>
                    <Show when={!open()}>
                      <PackagePicker
                        profile={props.profile}
                        today={findFocusDay(fitted(t(), picked() ?? dueInPackage(props.profile, t())))?.id ?? null}
                        days={focusSessions.filter((f) => !(pregnant() && f.id === "powerlifting"))}
                        fits={(id) => fitted(t(), id) === id}
                        onPick={setPicked}
                      />
                    </Show>
                  </div>
                  {/* FB-090: the shield is the day picker; Full body and My plan only show its progress. */}
                  <Show when={!open()}>
                    <ShieldPicker
                      def={shieldFor(props.profile.workout_package)}
                      painted={paintingOf(shieldFor(props.profile.workout_package), t()).painted}
                      round={dayRound(props.profile, t())}
                      suggested={suggestedLabel(t())}
                      selected={today().focus?.id}
                      fits={(id) => fitsToday(t(), id)}
                      onPick={setPicked}
                    />
                  </Show>
                  <p class="text-sm opacity-70">
                    {pickWhy(today().focus)} {isShort() ? "About 30 minutes" : today().items.filter((i) => !i.skipped).length > 5 ? "About 60 to 70 minutes" : today().items.some((i) => i.extra && !i.skipped) ? "About 60 minutes" : "About 50 minutes"}, {setsText(today())}.
                  </p>
                  <Show when={today().easing}>
                    <p class="mt-2 text-sm" data-testid="ease-in-note">{easeInNote}</p>
                  </Show>
                  <Show when={packageOf(today().focus?.id)?.pkg.note}>
                    {(note) => <p class="mt-2 text-sm opacity-70" data-testid="package-note">{note()}</p>}
                  </Show>
                  {/* The daily line says weights go up by themselves, which the ease-in holds back. */}
                  <Show when={!today().easing}>
                    <p class="mt-1 text-sm" data-testid="steady-line">{lineOfTheDay(steadyLines, new Date())}</p>
                  </Show>
                  {/* FB-052: the pick made after the last workout. */}
                  <Show when={!open() && tapped() === undefined && picked() !== null && today().focus?.id === picked() && today().focus}>
                    {(f) => (
                      <p class="mt-2 text-sm" data-testid="picked-note">
                        {pickedNote(f().name)}
                      </p>
                    )}
                  </Show>
                  {/* FB-039: why the recommendation changed, looking forward only. */}
                  <Show when={catchUpNote(today().catchUp, today().items.some((i) => i.extra && !i.skipped))}>
                    {(note) => (
                      <p class="mt-2 text-sm" data-testid="catch-up-note">
                        {note()}
                      </p>
                    )}
                  </Show>
                  {/* FB-015: weak muscles get more of today's workout. */}
                  <Show when={pushedNames(today()).length > 0}>
                    <p class="mt-2 text-sm" data-testid="weak-note">
                      Extra work today for what still feels weak: {pushedNames(today()).join(", ")}.
                    </p>
                  </Show>
                  <Show when={notes().length > 0}>
                    <div role="status" class="alert alert-info alert-soft text-base-content mt-3" data-testid="check-notes">
                      <ul class="flex flex-col gap-1">
                        <For each={notes()}>{(n) => <li>{n}</li>}</For>
                      </ul>
                    </div>
                  </Show>
                  {/* Carousel: one slide per exercise that is on today, each with its moving photo. */}
                  <Show when={questMarks(t())}>
                    {(q) => {
                      const n = () => today().items.filter((i) => !i.skipped && q().ids.includes(i.exercise.id)).length;
                      return (
                        <Show when={n() > 0}>
                          <p class="mt-2 text-sm font-bold" data-testid="quest-note">
                            🚩 {builds(n(), q().what)}
                          </p>
                        </Show>
                      );
                    }}
                  </Show>
                  <div class="mt-3">
                    <SessionCarousel items={today().items.filter((i) => !i.skipped)} quest={questMarks(t())} />
                  </div>
                </section>
                <Show when={!openSession(t())}>
                  <EverydayStrengthCard profile={props.profile} answers={answers()} onAnswer={(k, v) => setAnswers({ ...answers(), [k]: v })} />
                </Show>
                {/* Fixed above the bottom-right corner, where Netlify's free plan shows its badge. */}
                <div class="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 px-4 pb-2">
                  <button type="button" class="btn btn-primary btn-lg w-full" disabled={busy()} onClick={() => void start()}>
                    {openSession(t()) ? resumeToday : "Start session"}
                  </button>
                </div>
              </Show>
            </Show>
          );
          return (
            <Show
              when={timer()}
              keyed
              fallback={
                <>
                  <Show when={!openSession(t())}>
                    <ActivityPicker activities={activities()} picked={activity()} onPick={setActivity} />
                  </Show>
                  <Show when={doing() !== WORKOUT} fallback={workout()}>
                    <BodyWeightToday profile={props.profile} value={weight()} onChange={setWeight} />
                    <Show
                      when={findMove(doing())}
                      fallback={
                        <Show when={doing()} keyed>
                          {(id) => (
                            <section class="card bg-base-200 gap-4 p-4" aria-labelledby="activity-title">
                              <h2 id="activity-title" class="text-xl font-bold">
                                {activities().find((a) => a.id === id)!.name}
                              </h2>
                              <ClassForm profile={props.profile} classes={t().classes} type={id} onSaved={() => saved(classCopy.logged)} />
                            </section>
                          )}
                        </Show>
                      }
                    >
                      <WalkPlan
                        profile={props.profile}
                        move={doing()}
                        walks={t().walks}
                        onStart={(timer) => {
                          void saveWeight();
                          setTimer(timer);
                        }}
                        onSaved={saved}
                      />
                    </Show>
                  </Show>
                </>
              }
            >
              {(running) => <WalkTimer profile={props.profile} timer={running} onSaved={saved} onLeave={() => setTimer(null)} />}
            </Show>
          );
        }}
      </Show>
    </>
  );
}

/** FB-056: what today is, on top of the page. Icons in one row that scrolls sideways; a radio group, so one choice. */
function ActivityPicker(props: { activities: { id: string; name: string }[]; picked: string; onPick: (id: string) => void }) {
  let row: HTMLDivElement | undefined;
  // Only for a pick that starts off screen (`?do=`); a tapped one is already in view.
  onSettled(() => {
    const tile = row?.querySelector<HTMLElement>("input:checked")?.parentElement;
    if (row && tile) row.scrollTo?.({ left: tile.offsetLeft - (row.clientWidth - tile.offsetWidth) / 2 });
  });
  return (
    <div ref={row} class="relative -mx-4 overflow-x-auto px-4 py-1" data-testid="activity-picker">
      <div role="radiogroup" aria-label="What are you doing today?" class="flex w-max gap-2">
        <For each={props.activities}>
          {(a) => (
            <label class={`btn h-auto w-18 flex-col gap-1 px-0 py-2 text-xs ${props.picked === a.id ? "btn-primary" : ""}`}>
              <input type="radio" name="activity" class="sr-only" aria-label={a.name} checked={props.picked === a.id} onChange={() => props.onPick(a.id)} />
              <ActivityIcon id={a.id} />
              <span class="whitespace-nowrap">{a.name}</span>
            </label>
          )}
        </For>
      </div>
    </div>
  );
}

/** "3 sets each", or "2-3 sets" when the small moves get fewer. */
const setsText = (plan: { sets: number; items: { sets: number; skipped: boolean }[] }) =>
  plan.sets > 1 && plan.items.some((i) => !i.skipped && i.sets < plan.sets) ? `${plan.items.reduce((min, i) => Math.min(min, i.sets), plan.sets)}-${plan.sets} sets` : `${plan.sets} ${plan.sets === 1 ? "set" : "sets"} each`;

/** The muscles that get an extra set in this plan, by their plain names. */
const pushedNames = (plan: { items: { pushed: boolean; skipped: boolean; exercise: { pattern: string | null } }[] }) => [
  ...new Set(plan.items.filter((i) => i.pushed && !i.skipped).map((i) => patternFocus[i.exercise.pattern!]!)),
];

const recommended = { name: "Recommended", why: "Full body, a new mix each time." };
const easeInNote = "First 4 weeks: go light, 12-15 reps with about 3 left in the tank.";
/** The card's title: the picked focus, or Recommended (the next A or B; the letter stays internal). */
const pickName = (f: { id: string; name: string } | null | undefined) => (f ? (packageOf(f.id)?.pkg.name ?? f.name) : recommended.name);
const pickWhy = (f: { id: string } | null | undefined) => {
  const why = findFocus(f?.id)?.why;
  return why ? `${why}.` : recommended.why;
};
