import { createEffect, createMemo, createSignal, For, onCleanup, onSettled, Show, untrack } from "solid-js";
import { useLocation, useNavigate } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { useProfile } from "../profile/profileStore";
import { canReopen, countedWorkouts, heavySorenessLast, openSession, readTraining, sessionCheck, setsInSession, weakMusclesNow, type Training } from "./history";
import { buildToday, type PlanItem } from "./plan";
import { findFocus } from "../../content";
import { sessionName } from "../progress/copy";
import { newLevels } from "../progress/strength";
import { cancelWorkout, dropSession, finishSession, type LoadChange } from "./actions";
import { moveLater } from "../../domain/replacement/replacement";
import { ExerciseStep } from "./ExerciseStep";
import { WarmupStep, CoreStep, CardioStep, CooldownStep } from "./SimpleSteps";
import { showClassToast } from "../classes/ClassToast";
import { FinishStep, DoneScreen, type MuscleChoice, type SessionRecap } from "./FinishStep";
import { findExercise, patternFocus } from "../../content";
import { weeks } from "../../domain/consistency/consistency";
import { checkNotes, heavySorenessNote } from "../safety/copy";
import { clearAlerts, setAlerts, unlockSound } from "../timer/alerts";
import { ringFor, WorkBar, type StartWork, type Work } from "./WorkTimer";
import { Redirect } from "../../app/screens/Redirect";
import { Avatar } from "../../app/Avatar";
import { celebrateSection, watchCards, type Point } from "../../app/motion";

export function SessionScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const short = () => new URLSearchParams(location.search).get("short") === "1";
  return <Show when={profile()}>{(p) => <SessionFlow profile={p()} short={short()} />}</Show>;
}

type Phase = "auto" | "run" | "done";

function SessionFlow(props: { profile: Profile; short: boolean }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const navigate = useNavigate();
  const [phase, setPhase] = createSignal<Phase>("auto");
  /** FB-101: the first tap on "Cancel workout" asks again. */
  const [cancelling, setCancelling] = createSignal(false);
  const [chosen, setChosen] = createSignal<Record<string, string>>({});
  const [changes, setChanges] = createSignal<LoadChange[]>([]);
  /** Weighted exercises in any order (FB-010) and "Do another exercise first": slot order for this session only. */
  const [order, setOrder] = createSignal<string[] | null>(null);
  const startedAt = new Date().toISOString();

  const open = () => (training() ? openSession(training()!) : undefined);
  const mode = () => {
    const t = training();
    if (!t) return null;
    const p = phase();
    if (p !== "auto") return p;
    // The quick check lives on the Today page; without an open session there is nothing to run here.
    return open() ? "run" : "today";
  };
  /** An open session keeps its own variant. */
  const isShort = () => open()?.variant === "short";
  /** The quick check's answers, saved with the session by the Today page. */
  const check = () => (open() ? sessionCheck(training()!, open()!) : { knee: "none" as const, hand: "none" as const, back: false, lowEnergy: false });

  const today = createMemo(() =>
    training() ? buildToday({ profile: props.profile, training: training()!, now: startedAt, ...check(), chosen: chosen(), sessionId: open()?.id, short: isShort(), focus: open()?.focus ?? null }) : null,
  );

  const steps = () => {
    const t = today();
    if (!t) return [];
    return [
      { kind: "warmup" as const },
      { kind: "core" as const },
      ...loadsInOrder(t).map((item) => ({ kind: "load" as const, item })),
      ...(t.short ? [] : [{ kind: "cardio" as const }, { kind: "cooldown" as const }]),
      { kind: "finish" as const },
    ];
  };

  const loadsInOrder = (t: NonNullable<ReturnType<typeof today>>) => ordered(t.items.filter((i) => !i.skipped));
  const ordered = (items: PlanItem[]) => {
    const o = order();
    return o ? [...items].sort((a, b) => o.indexOf(a.slot) - o.indexOf(b.slot)) : items;
  };
  /** "Do another exercise first": this card moves one place down, and the page goes to the one that took its place. */
  const moveLaterAt = (slot: string) => {
    const items = ordered(today()!.items.filter((i) => !i.skipped)).map((i) => i.slot);
    const at = items.indexOf(slot);
    const moved = moveLater(items, at);
    setOrder(moved);
    const to = today()!.items.find((i) => i.slot === moved[at]);
    if (to) scrollToCard(`sec-${to.exercise.id}`);
  };
  /**
   * FB-010: sections can be done in any order. The section bar jumps to any section after the warm-up;
   * "next" goes to the first section not done yet, in program order, then to finish.
   */
  const [doneSteps, setDoneSteps] = createSignal<Set<string>>(new Set());
  /** FB-014: sets per exercise for today, when "+ Set" or "− Set" was used. */
  const [setCounts, setSetCounts] = createSignal<Record<string, number>>({});
  /** FB-041: one rest at a time, for the exercise that was logged last. It shows in a bar at the bottom of the screen. */
  const [rest, setRestState] = createSignal<{ exerciseId: string; ends: number } | null>(null);
  const setRest = (r: { exerciseId: string; ends: number } | null) => {
    cancelWork();
    setRestState(r);
    if (r) setAlerts("rest", [{ at: r.ends, title: "Rest is over", body: findExercise(r.exerciseId)?.name, url: "/session" }], true);
    else clearAlerts("rest");
  };
  /** FB-074: the countdown for a timed move, warm-up or stretch. It takes the rest bar's place, so starting one ends the rest. */
  const [work, setWork] = createSignal<Work | null>(null);
  const startWork: StartWork = (w) => {
    setRest(null);
    const next = { ...w, startedAt: Date.now() };
    ringFor(next);
    setWork(next);
  };
  function cancelWork(id?: string) {
    const w = untrack(work);
    if (!w || (id && w.id !== id)) return;
    clearAlerts("work");
    setWork(null);
  }
  onCleanup(() => {
    clearAlerts("rest");
    clearAlerts("work");
  });
  const stepKey = (x: ReturnType<typeof steps>[number]) => (x.kind === "load" ? x.item.slot : x.kind);
  const isDone = (x: ReturnType<typeof steps>[number]) => {
    if (doneSteps().has(stepKey(x))) return true;
    if (x.kind !== "load") return false;
    const t = training();
    const s = open();
    return !!t && !!s && setsInSession(t, s.id, x.item.exercise.id).length >= (setCounts()[x.item.exercise.id] ?? x.item.sets);
  };
  const sectionLabel = (x: ReturnType<typeof steps>[number]) =>
    x.kind === "load" ? x.item.exercise.name : x.kind === "warmup" ? "Warm-up" : x.kind === "core" ? "Core" : x.kind === "cardio" ? "Cardio" : x.kind === "cooldown" ? "Cooldown" : "Finish";
  /** FB-014: every section is a card on one page; the id is what the tab bar scrolls to. */
  const cardId = (x: ReturnType<typeof steps>[number]) => (x.kind === "load" ? `sec-${x.item.exercise.id}` : `sec-${x.kind}`);
  const scrollToCard = (id: string) =>
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  const firstOpen = (done: Set<string>) =>
    steps().find((x) => x.kind !== "finish" && x.kind !== "cooldown" && !done.has(stepKey(x)) && !isDone(x)) ?? steps().at(-1);
  /** FB-071: sections with a set logged but not all of them; before any, the first section still to do. */
  const inProgress = () => {
    const t = training();
    const s = open();
    if (!t || !s) return new Set<string>();
    const started = steps().filter((x) => x.kind === "load" && !isDone(x) && setsInSession(t, s.id, x.item.exercise.id).length > 0);
    const first = firstOpen(doneSteps());
    return new Set((started.length > 0 ? started : first && first.kind !== "finish" ? [first] : []).map(cardId));
  };
  /** "Next": mark this section done, then go to the first section not done yet, in program order, then to finish. */
  const next = (x: ReturnType<typeof steps>[number]) => {
    const done = new Set(doneSteps()).add(stepKey(x));
    setDoneSteps(done);
    const to = firstOpen(done);
    if (to) scrollToCard(cardId(to));
  };
  /** Stopped for pain: done, but nothing to cheer about (FB-086). */
  const quiet = new Set<string>();
  const markDone = (x: ReturnType<typeof steps>[number]) => {
    quiet.add(cardId(x));
    setDoneSteps(new Set(doneSteps()).add(stepKey(x)));
  };
  /** Where to land when an open session is resumed: the first weighted exercise with sets still to log. */
  const resumeAt = () => {
    const t = training();
    const s = open();
    if (!t || !s || !t.sets.some((x) => x.session_id === s.id)) return null;
    const list = steps();
    return list.find((x) => x.kind === "load" && setsInSession(t, s.id, x.item.exercise.id).length < x.item.sets) ?? list.at(-1) ?? null;
  };

  const [finishedId, setFinishedId] = createSignal("");
  const [felt, setFelt] = createSignal<{ muscles: MuscleChoice[]; weak: string[] }>({ muscles: [], weak: [] });
  const [recap, setRecap] = createSignal<SessionRecap | undefined>(undefined);

  /** Saved right away with no answers: the reward comes first, the questions after it (FB-080). */
  async function onFinish() {
    const s = open();
    if (!s) return;
    unlockSound(); // this tap is what lets the finish moment play
    // Hold the run screen: once the session is saved as finished there is no open session, which would send this page to /today.
    setPhase("run");
    setRest(null);
    setFinishedId(s.id);
    const t = training()!;
    // A muscle marked as weak stays marked until the person takes it off.
    const marked = weakMusclesNow(t);
    const muscles = trainedMuscles(s.id);
    const weak = muscles.map((m) => m.pattern).filter((x) => marked.includes(x));
    setFelt({ muscles, weak });
    const sets = t.sets.filter((x) => x.session_id === s.id).sort((a, b) => a.created_at.localeCompare(b.created_at));
    const ids = [...new Set(sets.map((x) => x.exercise_id))];
    setChanges(await finishSession(props.profile, s.id, null, weak));
    void syncNow(); // so friends see it, and a Together day shows, without opening the app again
    const after = await readTraining(props.profile.id);
    const thisWeek = weeks(countedWorkouts(after), props.profile.sessions_per_week, new Date()).at(-1)!;
    setRecap({
      name: sessionName({ template: s.template, focus: findFocus(s.focus)?.name ?? null }),
      exercises: ids.map((id) => findExercise(id)?.name ?? id),
      sets: sets.length,
      week: { count: thisWeek.count, target: props.profile.sessions_per_week },
      shareButton: props.profile.share_button ?? false,
      levels: newLevels(after, s.id),
    });
    setPhase("done");
    window.scrollTo?.(0, 0);
  }

  /** FB-015: the muscles worked in this session, for the optional chips after it. */
  const trainedMuscles = (sessionId: string | undefined) =>
    [...new Set(training()!.sets.filter((s) => s.session_id === sessionId && s.pattern).map((s) => s.pattern!))]
      .filter((pattern) => patternFocus[pattern])
      .map((pattern) => ({ pattern, name: patternFocus[pattern]! }));

  const notes = () => {
    const t = today();
    if (!t) return [];
    const list = checkNotes({ ...check(), kneeMode: t.kneeMode });
    if (training() && heavySorenessLast(training()!)) list.push(heavySorenessNote);
    return list;
  };

  return (
    // Extra bottom padding keeps the last card clear of the rest bar (FB-041).
    <section class={`${mode() === "run" ? "workout " : ""}flex flex-col gap-4 p-4 pb-[calc(4rem+env(safe-area-inset-bottom))]`}>
      <Show when={mode()} fallback={<span class="loading loading-spinner" />}>
        {(m) => (
          <>
            <Show when={m() === "today"}>
              <Redirect to={props.short ? "/today?short=1" : "/today"} />
            </Show>
            <Show when={m() === "run" && today()}>
              {(t) => <Run today={t()} notes={notes()} />}
            </Show>
            <Show when={m() === "done"}>
              <DoneScreen
                profile={props.profile}
                sessionId={finishedId()}
                changes={changes()}
                recap={recap()}
                muscles={felt().muscles}
                weak={felt().weak}
                canUndo={!!training() && canReopen(training()!, finishedId())}
                onUndo={() => {
                  // FB-095: the workout is open again, so the run screen comes back.
                  setChanges([]);
                  setRecap(undefined);
                  setPhase("auto");
                }}
              />
            </Show>
          </>
        )}
      </Show>
      <Show when={work()}>{(w) => <WorkBar work={w()} onChange={setWork} />}</Show>
    </section>
  );

  function Run(p: { today: NonNullable<ReturnType<typeof today>>; notes: string[] }) {
    // FB-010: in any order, so the counter shows how many sections are done, not a position.
    // The cooldown is optional, so it is not part of "done" (FB-018).
    const countable = () => steps().filter((x) => x.kind !== "finish" && x.kind !== "cooldown");
    const total = () => countable().length;
    const doneCount = () => countable().filter(isDone).length;
    const sessionId = () => open()?.id;
    const cardIds = () => steps().map(cardId);
    const stepFor = (id: string) => steps().find((x) => cardId(x) === id);

    // FB-014: the tab of the section at the top of the screen is the active one.
    const [active, setActive] = createSignal(cardIds()[0] ?? "");
    let bar: HTMLElement | undefined;
    let tabs: HTMLDivElement | undefined;
    let runner: HTMLSpanElement | undefined;
    const cards = watchCards();
    onCleanup(cards.stop);
    /** Where the last tap was, for the confetti. A set logged by its timer has no tap, so an old one doesn't count. */
    let finger: (Point & { time: number }) | null = null;
    const celebrate = (id: string) => {
      if (quiet.has(id)) return;
      const recent = finger && Date.now() - finger.time < 1500 ? finger : null;
      celebrateSection(document.getElementById(id), tabs?.querySelector(`[data-card="${id}"] [aria-label="done"]`), runner, recent);
    };
    const onScroll = () => {
      const line = (bar?.getBoundingClientRect().bottom ?? 0) + 40;
      let current = cardIds()[0] ?? "";
      for (const id of cardIds()) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= line) current = id;
      }
      // At the very bottom the last short cards can't reach the top line.
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) current = cardIds().at(-1) ?? current;
      setActive(current);
    };
    onSettled(() => {
      window.addEventListener("scroll", onScroll, { passive: true });
      const onDown = (e: PointerEvent) => (finger = { x: e.clientX, y: e.clientY, time: Date.now() });
      window.addEventListener("pointerdown", onDown, { passive: true });
      // Start at the top (the check screen may have left the page scrolled), or where an open session left off.
      const resume = resumeAt();
      if (resume) scrollToCard(cardId(resume));
      else window.scrollTo?.(0, 0);
      return () => {
        window.removeEventListener("scroll", onScroll);
        window.removeEventListener("pointerdown", onDown);
      };
    });
    // Keep the active tab in view inside the sideways-scrolling bar.
    createEffect(active, (id) => {
      const tab = tabs?.querySelector<HTMLElement>(`[data-card="${id}"]`);
      if (tabs && tab) tabs.scrollTo?.({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    });

    return (
      <>
        <header class="flex items-center justify-between">
          <h1 class="text-2xl font-bold">{sessionName(p.today)}</h1>
          <div class="flex items-center gap-2">
            <span class="text-sm opacity-70">
              {doneCount()} of {total()} done
            </span>
            {/* FB-101: a text button, two taps: the first asks, the second cancels the workout in progress. */}
            <Show when={sessionId()}>
              <button
                type="button"
                class="btn btn-ghost btn-sm text-error"
                data-cancel-workout
                onClick={async () => {
                  if (!cancelling()) return setCancelling(true);
                  const t = training();
                  const id = sessionId();
                  if (t && id) await cancelWorkout(t, id);
                  setCancelling(false);
                  navigate("/");
                }}
              >
                {cancelling() ? "Tap again to cancel" : "Cancel workout"}
              </button>
            </Show>
          </div>
        </header>
        {/* FB-014: every section on one page. The bar stays at the top; a tap scrolls to that section. Done tabs turn green, the one in progress yellow. */}
        <nav ref={bar} class="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-base-100 px-4 pt-2 pb-2 shadow-sm" aria-label="Sections">
          <div ref={tabs} class="-mx-4 overflow-x-auto px-4">
            <div role="tablist" class="tabs tabs-box tabs-sm w-max flex-nowrap gap-1">
              <For each={cardIds()}>
                {(id: string) => {
                  let last = stepFor(id)!;
                  const sec = () => (last = stepFor(id) ?? last);
                  const done = () => sec().kind !== "finish" && isDone(sec());
                  const doing = () => inProgress().has(id);
                  const on = () => active() === id;
                  const color = () => (done() ? "bg-success text-success-content" : doing() ? "tab-doing" : "");
                  const ring = () => (done() ? "ring-2 ring-success" : "ring-2 ring-(--doing-line)") + " ring-offset-1 ring-offset-base-200";
                  return (
                    <button
                      type="button"
                      role="tab"
                      data-card={id}
                      class={`tab whitespace-nowrap ${color()} ${on() ? (color() ? ring() : "tab-active") : ""}`}
                      aria-selected={String(on()) as "true" | "false"}
                      onClick={() => {
                        setActive(id);
                        scrollToCard(id);
                      }}
                    >
                      {done() ? <span class="mr-1 inline-block" aria-label="done">✓</span> : null}
                      {sectionLabel(sec())}
                    </button>
                  );
                }}
              </For>
            </div>
          </div>
          {/* FB-086: the person's own avatar walks along the bar. */}
          <div class="workout-track">
            <span class="workout-runner" style={{ transform: `translateX(${(doneCount() / Math.max(1, total())) * 100}%)` }} aria-hidden="true">
              <span ref={runner} class="inline-block">
                <Avatar name={props.profile.display_name} avatar={props.profile.avatar} size="small" />
              </span>
            </span>
            <progress class="progress progress-primary block h-1.5 w-full" value={doneCount()} max={total()} />
          </div>
        </nav>
        <Show when={p.notes.length > 0}>
          <div role="status" class="alert alert-info alert-soft text-base-content">
            <ul class="list-inside">{p.notes.map((n) => <li>{n}</li>)}</ul>
          </div>
        </Show>
        {/* Keyed by card id (the exercise id for weighted ones), so a swapped exercise gets fresh state. */}
        <For each={cardIds()}>
          {(id: string) => {
            let last = stepFor(id)!;
            const sec = () => (last = stepFor(id) ?? last);
            const done = () => sec().kind !== "finish" && isDone(sec());
            // Only a section that gets done while it is on the page, not one that was done before a reload.
            createEffect(done, (now, before) => {
              if (now && before === false) celebrate(id);
            });
            return (
              <article
                id={id}
                ref={(el: HTMLElement) => cards.add(el)}
                class={`card scroll-mt-26 bg-base-100 ${done() ? "card-done" : inProgress().has(id) ? "card-doing" : ""}`}
                aria-label={sectionLabel(sec())}
              >
                <div class="card-body gap-3 p-4">
                  <Show when={done()}>
                    <span class="badge badge-success self-end" data-done-badge>✓ Done</span>
                  </Show>
                  {untrack(() => {
                    // A card's kind never changes for its id, so this runs once; the props below stay live.
                    const x = sec();
                    if (x.kind === "warmup") return <WarmupStep today={p.today} working={work()?.id} onWork={startWork} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "core") return <CoreStep today={p.today} working={work()?.id} onWork={startWork} profile={props.profile} sessionId={sessionId()} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "cardio") return <CardioStep today={p.today} working={work()?.id} onWork={startWork} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "cooldown") return <CooldownStep today={p.today} working={work()?.id} onWork={startWork} />;
                    if (x.kind === "finish")
                      return (
                        <FinishStep
                          allDone={total() > 0 && doneCount() === total()}
                          canFinish={training()!.sets.some((s) => s.session_id === sessionId())}
                          onFinish={onFinish}
                          onStop={async () => {
                            await dropSession(sessionId()!);
                            setPhase("auto");
                          }}
                          profile={props.profile}
                          onWalkSaved={async (message) => {
                            const id = sessionId()!;
                            showClassToast(message);
                            navigate("/");
                            await dropSession(id);
                          }}
                        />
                      );
                    const exId = x.item.exercise.id;
                    let lastItem = x.item;
                    const item = () => (lastItem = p.today.items.find((i) => i.exercise.id === exId) ?? lastItem);
                    return (
                      <ExerciseStep
                        profile={props.profile}
                        sessionId={sessionId()!}
                        item={item()}
                        training={training()!}
                        restEnds={rest()?.exerciseId === exId ? rest()!.ends : null}
                        onRest={(ends) => setRest(ends === null ? null : { exerciseId: exId, ends })}
                        working={work()?.id === exId}
                        onWork={startWork}
                        onCancelWork={() => cancelWork(exId)}
                        onNext={() => next(sec())}
                        onStopped={() => markDone(sec())}
                        onSetsChange={(n) => {
                          setSetCounts({ ...setCounts(), [exId]: n });
                          const d = new Set(doneSteps());
                          d.delete(stepKey(sec()));
                          setDoneSteps(d);
                        }}
                        onChoose={(slot, exerciseId) => setChosen({ ...chosen(), [slot]: exerciseId })}
                        kneeMode={p.today.kneeMode}
                        restLegs={p.today.restLegs}
                        avoid={{ hand: p.today.hand, back: p.today.back, noHeavy: p.today.noHeavy }}
                        taken={[...p.today.items.filter((i) => !i.skipped && i.exercise.id !== exId).map((i) => i.exercise.id), ...p.today.core.exercises.map((e) => e.id)]}
                        canMoveLater={(() => {
                          const loads = steps().filter((s) => s.kind === "load");
                          return loads.findIndex((s) => s.kind === "load" && s.item.exercise.id === exId) < loads.length - 1;
                        })()}
                        onMoveLater={() => moveLaterAt(item().slot)}
                      />
                    );
                  })}
                </div>
              </article>
            );
          }}
        </For>
      </>
    );
  }
}
