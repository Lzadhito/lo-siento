import { createMemo, createSignal, For, Show } from "solid-js";
import { useLocation } from "@solidjs/router";
import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { useProfile } from "../profile/profileStore";
import { countedSessions, hasScreening, heavySorenessLast, kneeChecks, openSession, readTraining, setsInSession, type Training } from "./history";
import { buildToday, type PlanItem } from "./plan";
import { dropSession, finishSession, startSession, savePain, type LoadChange } from "./actions";
import { kneeStatus, type KneeStatus } from "../../domain/safety/safety";
import { bringForward } from "../../domain/session/session";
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
  const [step, setStep] = createSignal<number | null>(null);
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
      // FB-010: before each weighted exercise (while 2+ are left), the person picks which one is next.
      ...loadsInOrder(t).flatMap((item, at, all) =>
        all.length - at > 1 ? [{ kind: "pick" as const, at, left: all.slice(at) }, { kind: "load" as const, item }] : [{ kind: "load" as const, item }],
      ),
      ...(t.short ? [] : [{ kind: "cardio" as const }]),
      { kind: "finish" as const },
    ];
  };

  const loadsInOrder = (t: NonNullable<ReturnType<typeof today>>) => ordered(t.items.filter((i) => !i.skipped));
  const ordered = (items: PlanItem[]) => {
    const o = order();
    return o ? [...items].sort((a, b) => o.indexOf(a.slot) - o.indexOf(b.slot)) : items;
  };
  const moveLaterAt = (slot: string) => {
    const items = ordered(today()!.items.filter((i) => !i.skipped)).map((i) => i.slot);
    setOrder(moveLater(items, items.indexOf(slot)));
  };
  /** FB-010: do `slot` next, at load position `at`, then go to it. Warm-up and core stay first, cardio stays last. */
  const pickNext = (at: number, slot: string) => {
    const items = loadsInOrder(today()!).map((i) => i.slot);
    setOrder(bringForward(items, at, slot));
    next();
  };

  // Resume at the first load exercise that still has sets to log.
  const resumeAt = () => {
    const t = training();
    const s = open();
    if (!t || !s) return 0;
    const list = steps();
    const idx = list.findIndex((x) => x.kind === "load" && setsInSession(t, s.id, x.item.exercise.id).length < x.item.sets);
    const logged = t.sets.some((x) => x.session_id === s.id);
    return logged ? (idx === -1 ? list.length - 2 : idx) : 0;
  };
  const current = () => step() ?? resumeAt();
  const next = () => setStep(current() + 1);

  async function onChecked(r: CheckResult) {
    if (r.danger) return setPhase("blocked");
    const { profile } = props;
    const t = training()!;
    const prev = kneeChecks(t).at(-1)?.score ?? null;
    const status = kneeStatus(r.knee, prev);
    // Switch to the session first. The new session row shows up in the live query before the saves below
    // finish, and the screen must already know today's knee and energy answers when that happens.
    setFresh({ lowEnergy: r.lowEnergy, knee: status });
    setStep(0);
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
    const s = () => steps()[Math.min(current(), steps().length - 1)]!;
    // Pick screens don't count as steps in the counter.
    const real = () => steps().filter((x) => x.kind !== "pick");
    const total = () => real().length;
    const position = () => steps().slice(0, Math.min(current(), steps().length - 1) + 1).filter((x) => x.kind !== "pick").length || 1;
    const loadKey = () => {
      const x = s();
      return x.kind === "load" ? x.item.exercise.id : null;
    };
    const sessionId = () => open()?.id;
    return (
      <>
        <header class="flex items-center justify-between">
          <h1 class="text-2xl font-bold">Session {p.today.template}</h1>
          <span class="text-sm opacity-70">
            {position()} / {total()}
          </span>
        </header>
        <progress class="progress progress-primary" value={position()} max={total()} />
        <Show when={current() === 0 && p.notes.length > 0}>
          <div role="status" class="alert alert-info alert-soft">
            <ul class="list-inside">{p.notes.map((n) => <li>{n}</li>)}</ul>
          </div>
        </Show>
        <Show when={s().kind === "warmup"}>
          <WarmupStep today={p.today} onNext={next} />
        </Show>
        <Show when={s().kind === "core"}>
          <CoreStep today={p.today} onNext={next} />
        </Show>
        <Show when={s().kind === "pick" ? (s() as { at: number; left: PlanItem[] }) : null}>
          {(pick) => (
            <div class="flex flex-col gap-3">
              <h2 class="text-xl font-bold">What's next?</h2>
              <p class="opacity-70">Any order works. Pick whatever's free.</p>
              <ul class="flex flex-col gap-2" aria-label="Exercises left">
                <For each={pick().left}>
                  {(i, n) => (
                    <li>
                      <button type="button" class={`btn btn-lg h-auto w-full justify-between py-3 ${n() === 0 ? "btn-primary" : "btn-outline"}`} onClick={() => pickNext(pick().at, i.slot)}>
                        <span>{i.exercise.name}</span>
                        <Show when={n() === 0}>
                          <span class="badge badge-sm">Suggested</span>
                        </Show>
                      </button>
                    </li>
                  )}
                </For>
              </ul>
            </div>
          )}
        </Show>
        {/* Keyed by exercise, so each exercise gets fresh state (counts, rest, stopped). */}
        <Show when={loadKey()} keyed>
          {(id: string) => {
            let last = (s() as { item: PlanItem }).item;
            const item = () => (last = p.today.items.find((i) => i.exercise.id === id) ?? last);
            return (
              <ExerciseStep
                profile={props.profile}
                sessionId={sessionId()!}
                item={item()}
                training={training()!}
                onNext={next}
                onChoose={(slot, exerciseId) => setChosen({ ...chosen(), [slot]: exerciseId })}
                kneeMode={p.today.kneeMode}
                canMoveLater={(() => {
                  const loads = steps().filter((x) => x.kind === "load");
                  return loads.findIndex((x) => x.kind === "load" && x.item.exercise.id === id) < loads.length - 1;
                })()}
                onMoveLater={() => moveLaterAt(item().slot)}
              />
            );
          }}
        </Show>
        <Show when={s().kind === "cardio"}>
          <CardioStep today={p.today} onNext={next} />
        </Show>
        <Show when={s().kind === "finish"}>
          <FinishStep
            canFinish={training()!.sets.some((x) => x.session_id === sessionId())}
            onFinish={onFinish}
            onStop={async () => {
              await dropSession(sessionId()!);
              setPhase("auto");
            }}
          />
        </Show>
      </>
    );
  }
}

