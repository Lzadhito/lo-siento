import { createEffect, createMemo, createSignal, For, onSettled, Show, untrack } from "solid-js";
import { useLocation } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { useProfile } from "../profile/profileStore";
import { countedSessions, hasScreening, heavySorenessLast, kneeChecks, openSession, readTraining, setsInSession, type Training } from "./history";
import { buildToday, type PlanItem } from "./plan";
import { dropSession, finishSession, startSession, savePain, type LoadChange } from "./actions";
import { kneeStatus, type KneeStatus } from "../../domain/safety/safety";
import { moveLater } from "../../domain/replacement/replacement";
import { PreSessionCheck, type CheckResult } from "../safety/PreSessionCheck";
import { DangerStop } from "../safety/DangerStop";
import { ExerciseStep } from "./ExerciseStep";
import { WarmupStep, CoreStep, CardioStep } from "./SimpleSteps";
import { FinishStep, DoneScreen, type SessionRecap } from "./FinishStep";
import { findExercise } from "../../content";
import { weeks } from "../../domain/consistency/consistency";
import { heavySorenessNote, kneeFriendly, kneeStop, lowEnergyNote } from "../safety/copy";
import { supabase } from "../../data/supabase";
import { syncNow, syncState } from "../../data/syncRunner";
import { announceStart } from "../notify/push";

export function SessionScreen() {
  const { profile } = useProfile();
  const location = useLocation();
  const short = () => new URLSearchParams(location.search).get("short") === "1";
  return <Show when={profile()}>{(p) => <SessionFlow profile={p()} short={short()} />}</Show>;
}

type Phase = "auto" | "blocked" | "run" | "done";

function SessionFlow(props: { profile: Profile; short: boolean }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const [phase, setPhase] = createSignal<Phase>("auto");
  const [fresh, setFresh] = createSignal<{ lowEnergy: boolean; knee: KneeStatus } | null>(null);
  const [chosen, setChosen] = createSignal<Record<string, string>>({});
  const [changes, setChanges] = createSignal<LoadChange[]>([]);
  /** Weighted exercises in any order (FB-010) and "Do another exercise first": slot order for this session only. */
  const [order, setOrder] = createSignal<string[] | null>(null);
  const startedAt = new Date().toISOString();

  const open = () => (training() ? openSession(training()!) : undefined);
  const resumeKnee = (t: Training, sessionId: string): KneeStatus => {
    const mine = t.pains.find((p) => p.session_id === sessionId && p.area === "knee");
    return mine ? kneeStatus(mine) : "none";
  };
  const mode = () => {
    const t = training();
    if (!t) return null;
    const p = phase();
    if (p !== "auto") return p;
    return open() ? "run" : "check";
  };
  /** An open session keeps its own variant; a new one follows the link it was started from. */
  const isShort = () => (open() ? open()!.variant === "short" : props.short);
  const lowEnergy = () => fresh()?.lowEnergy ?? open()?.low_energy ?? false;
  const knee = (): KneeStatus => fresh()?.knee ?? (open() && training() ? resumeKnee(training()!, open()!.id) : "none");

  const today = createMemo(() =>
    training() ? buildToday({ profile: props.profile, training: training()!, now: startedAt, lowEnergy: lowEnergy(), knee: knee(), chosen: chosen(), sessionId: open()?.id, short: isShort() }) : null,
  );

  const steps = () => {
    const t = today();
    if (!t) return [];
    return [
      { kind: "warmup" as const },
      { kind: "core" as const },
      ...loadsInOrder(t).map((item) => ({ kind: "load" as const, item })),
      ...(t.short ? [] : [{ kind: "cardio" as const }]),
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
  /** FB-014: sets per exercise for today, when "+ Add set" was used. */
  const [setCounts, setSetCounts] = createSignal<Record<string, number>>({});
  const stepKey = (x: ReturnType<typeof steps>[number]) => (x.kind === "load" ? x.item.slot : x.kind);
  const isDone = (x: ReturnType<typeof steps>[number]) => {
    if (doneSteps().has(stepKey(x))) return true;
    if (x.kind !== "load") return false;
    const t = training();
    const s = open();
    return !!t && !!s && setsInSession(t, s.id, x.item.exercise.id).length >= (setCounts()[x.item.exercise.id] ?? x.item.sets);
  };
  const sectionLabel = (x: ReturnType<typeof steps>[number]) =>
    x.kind === "load" ? x.item.exercise.name : x.kind === "warmup" ? "Warm-up" : x.kind === "core" ? "Core" : x.kind === "cardio" ? "Cardio" : "Finish";
  /** FB-014: every section is a card on one page; the id is what the tab bar scrolls to. */
  const cardId = (x: ReturnType<typeof steps>[number]) => (x.kind === "load" ? `sec-${x.item.exercise.id}` : `sec-${x.kind}`);
  const scrollToCard = (id: string) =>
    requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView?.({ behavior: "smooth", block: "start" }));
  const firstOpen = (done: Set<string>) =>
    steps().find((x) => x.kind !== "finish" && !done.has(stepKey(x)) && !isDone(x)) ?? steps().at(-1);
  /** "Next": mark this section done, then go to the first section not done yet, in program order, then to finish. */
  const next = (x: ReturnType<typeof steps>[number]) => {
    const done = new Set(doneSteps()).add(stepKey(x));
    setDoneSteps(done);
    const to = firstOpen(done);
    if (to) scrollToCard(cardId(to));
  };
  const markDone = (x: ReturnType<typeof steps>[number]) => setDoneSteps(new Set(doneSteps()).add(stepKey(x)));
  /** Where to land when an open session is resumed: the first weighted exercise with sets still to log. */
  const resumeAt = () => {
    const t = training();
    const s = open();
    if (!t || !s || !t.sets.some((x) => x.session_id === s.id)) return null;
    const list = steps();
    return list.find((x) => x.kind === "load" && setsInSession(t, s.id, x.item.exercise.id).length < x.item.sets) ?? list.at(-1) ?? null;
  };

  async function onChecked(r: CheckResult) {
    if (r.danger) return setPhase("blocked");
    const { profile } = props;
    const t = training()!;
    const prev = kneeChecks(t).at(-1)?.score ?? null;
    const status = kneeStatus(r.knee, prev);
    // Switch to the session first. The new session row shows up in the live query before the saves below
    // finish, and the screen must already know today's knee and energy answers when that happens.
    setFresh({ lowEnergy: r.lowEnergy, knee: status });
    setPhase("run");
    const s = await startSession(profile, today()!.template, r.lowEnergy, isShort() ? "short" : "full");
    await savePain(profile, s.id, "knee", r.knee);
    if (r.back) await savePain(profile, s.id, "back", { score: 3 });
    // FB-008: the server needs the session row first; the database decides if anyone is told.
    if (supabase && syncState().signedIn) void syncNow().then(() => announceStart(supabase!, s.id));
  }

  const [recap, setRecap] = createSignal<SessionRecap | undefined>(undefined);

  async function onFinish(soreness: number) {
    const s = open();
    if (!s) return;
    const t = training()!;
    const sets = t.sets.filter((x) => x.session_id === s.id);
    const ids = [...new Set(sets.map((x) => x.exercise_id))];
    setChanges(await finishSession(props.profile, s.id, soreness));
    const after = await readTraining(props.profile.id);
    const thisWeek = weeks(countedSessions(after), props.profile.sessions_per_week, new Date()).at(-1)!;
    setRecap({
      template: s.template,
      exercises: ids.map((id) => findExercise(id)?.name ?? id),
      sets: sets.length,
      week: { count: thisWeek.count, target: props.profile.sessions_per_week },
      shareButton: props.profile.share_button ?? false,
    });
    setPhase("done");
  }

  const notes = () => {
    const t = today();
    const list: string[] = [];
    if (!t) return list;
    if (knee() === "stop_legs") list.push(kneeStop);
    else if (t.kneeMode) list.push(kneeFriendly);
    if (lowEnergy()) list.push(lowEnergyNote);
    if (training() && heavySorenessLast(training()!)) list.push(heavySorenessNote);
    return list;
  };

  return (
    <section class="flex flex-col gap-4 p-4">
      <Show when={mode()} fallback={<span class="loading loading-spinner" />}>
        {(m) => (
          <>
            <Show when={m() === "check"}>
              <PreSessionCheck firstTime={!hasScreening(training()!)} profile={props.profile} onDone={onChecked} />
            </Show>
            <Show when={m() === "blocked"}>
              <DangerStop />
            </Show>
            <Show when={m() === "run" && today()}>
              {(t) => <Run today={t()} notes={notes()} />}
            </Show>
            <Show when={m() === "done"}>
              <DoneScreen changes={changes()} recap={recap()} />
            </Show>
          </>
        )}
      </Show>
    </section>
  );

  function Run(p: { today: NonNullable<ReturnType<typeof today>>; notes: string[] }) {
    // FB-010: in any order, so the counter shows how many sections are done, not a position.
    const countable = () => steps().filter((x) => x.kind !== "finish");
    const total = () => countable().length;
    const doneCount = () => countable().filter(isDone).length;
    const sessionId = () => open()?.id;
    const cardIds = () => steps().map(cardId);
    const stepFor = (id: string) => steps().find((x) => cardId(x) === id);

    // FB-014: the tab of the section at the top of the screen is the active one.
    const [active, setActive] = createSignal(cardIds()[0] ?? "");
    let bar: HTMLElement | undefined;
    let tabs: HTMLDivElement | undefined;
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
      // Start at the top (the check screen may have left the page scrolled), or where an open session left off.
      const resume = resumeAt();
      if (resume) scrollToCard(cardId(resume));
      else window.scrollTo?.(0, 0);
      return () => window.removeEventListener("scroll", onScroll);
    });
    // Keep the active tab in view inside the sideways-scrolling bar.
    createEffect(active, (id) => {
      const tab = tabs?.querySelector<HTMLElement>(`[data-card="${id}"]`);
      if (tabs && tab) tabs.scrollTo?.({ left: tab.offsetLeft - (tabs.clientWidth - tab.offsetWidth) / 2, behavior: "smooth" });
    });

    return (
      <>
        <header class="flex items-center justify-between">
          <h1 class="text-2xl font-bold">Session {p.today.template}</h1>
          <span class="text-sm opacity-70">
            {doneCount()} of {total()} done
          </span>
        </header>
        {/* FB-014: every section on one page. The bar stays at the top; a tap scrolls to that section. Done tabs turn green. */}
        <nav ref={bar} class="sticky top-0 z-20 -mx-4 flex flex-col gap-2 bg-base-100 px-4 pt-2 pb-2 shadow-sm" aria-label="Sections">
          <div ref={tabs} class="-mx-4 overflow-x-auto px-4">
            <div role="tablist" class="tabs tabs-box tabs-sm w-max flex-nowrap gap-1">
              <For each={cardIds()}>
                {(id: string) => {
                  let last = stepFor(id)!;
                  const sec = () => (last = stepFor(id) ?? last);
                  const done = () => sec().kind !== "finish" && isDone(sec());
                  const on = () => active() === id;
                  return (
                    <button
                      type="button"
                      role="tab"
                      data-card={id}
                      class={`tab whitespace-nowrap ${done() ? "bg-success text-success-content" : ""} ${on() ? (done() ? "ring-2 ring-success ring-offset-1 ring-offset-base-200" : "tab-active") : ""}`}
                      aria-selected={String(on()) as "true" | "false"}
                      onClick={() => {
                        setActive(id);
                        scrollToCard(id);
                      }}
                    >
                      {done() ? <span class="mr-1" aria-label="done">✓</span> : null}
                      {sectionLabel(sec())}
                    </button>
                  );
                }}
              </For>
            </div>
          </div>
          <progress class="progress progress-primary h-1.5" value={doneCount()} max={total()} />
        </nav>
        <Show when={p.notes.length > 0}>
          <div role="status" class="alert alert-info alert-soft">
            <ul class="list-inside">{p.notes.map((n) => <li>{n}</li>)}</ul>
          </div>
        </Show>
        {/* Keyed by card id (the exercise id for weighted ones), so a swapped exercise gets fresh state. */}
        <For each={cardIds()}>
          {(id: string) => {
            let last = stepFor(id)!;
            const sec = () => (last = stepFor(id) ?? last);
            const done = () => sec().kind !== "finish" && isDone(sec());
            return (
              <article
                id={id}
                class={`card scroll-mt-20 border-2 transition-colors ${done() ? "border-success bg-success/10" : "border-base-300 bg-base-100"}`}
                aria-label={sectionLabel(sec())}
              >
                <div class="card-body gap-3 p-4">
                  <Show when={done()}>
                    <span class="badge badge-success self-end">✓ Done</span>
                  </Show>
                  {untrack(() => {
                    // A card's kind never changes for its id, so this runs once; the props below stay live.
                    const x = sec();
                    if (x.kind === "warmup") return <WarmupStep today={p.today} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "core") return <CoreStep today={p.today} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "cardio") return <CardioStep today={p.today} onNext={() => next(sec())} done={done()} />;
                    if (x.kind === "finish")
                      return (
                        <FinishStep
                          canFinish={training()!.sets.some((s) => s.session_id === sessionId())}
                          onFinish={onFinish}
                          onStop={async () => {
                            await dropSession(sessionId()!);
                            setPhase("auto");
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
