import { createSignal, For, onCleanup, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { REST_MIN_S } from "../../domain/constants";
import { restRemaining } from "../../domain/session/session";
import { isCalibrating, stepDown, stepUp, type Load } from "../../domain/progression/progression";
import { calibrationMove } from "../safety/copy";
import { calibrateAfterSet1, logSet, saveLoad, saveSeatNote, stopExerciseForPain } from "./actions";
import { loadLabel } from "./FinishStep";
import { isBodyweightOnly, isTimed, type PlanItem } from "./plan";
import { machineStatus, sessionsDoneOn, setsInSession, settingFor, type Training } from "./history";
import { SwapPanel } from "./SwapPanel";
import { ExerciseLoop, Gallery } from "./Media";
import { markFound, markMissing } from "./swap";
import type { SwapReason } from "../../domain/replacement/replacement";
import { swapCopy } from "../safety/copy";
import { UnsureBox } from "../partner/UnsureBox";

type Props = {
  profile: Profile;
  sessionId: string;
  item: PlanItem;
  training: Training;
  onNext: () => void;
  onChoose: (slot: string, exerciseId: string) => void;
  kneeMode?: boolean;
  /** There is another exercise after this one to do first. */
  canMoveLater?: boolean;
  onMoveLater?: () => void;
  /** Stopped for pain: the section counts as done. */
  onStopped?: () => void;
};

const RIR = [0, 1, 2, 3, 4, 5];

/** One load exercise card: technique, then one compact row per set (FB-014) with a rest timer between. */
export function ExerciseStep(props: Props) {
  const ex = () => props.item.exercise;
  const timed = () => isTimed(ex());
  const target = () => props.item.target;
  const defaultCount = () => (timed() ? (target().seconds ?? 30) : (target().reps?.min ?? 10));

  const [count, setCount] = createSignal(defaultCount());
  const [formBroke, setFormBroke] = createSignal(false);
  const [rir, setRir] = createSignal<number | null>(null);
  const [restEnds, setRestEnds] = createSignal<number | null>(null);
  const [now, setNow] = createSignal(Date.now());
  const [message, setMessage] = createSignal<string | null>(null);
  const [stopped, setStopped] = createSignal(false);
  const [swapping, setSwapping] = createSignal<SwapReason | "ask" | null>(null);
  const [gallery, setGallery] = createSignal(false);

  // The timer stores an end time, so it stays right even if the screen sleeps.
  const tick = setInterval(() => setNow(Date.now()), 250);
  onCleanup(() => clearInterval(tick));

  const logged = () => setsInSession(props.training, props.sessionId, ex().id);
  const done = () => stopped() || logged().length >= props.item.sets;
  const setNo = () => logged().length + 1;
  const restLeft = () => restRemaining(restEnds(), now());
  const calibrating = () => isCalibrating(sessionsDoneOn(props.training, ex().id)) && !isBodyweightOnly(ex().id) && !timed();
  const seat = () => settingFor(props.training, ex().id)?.seat_note ?? "";
  const machineUnconfirmed = () => ex().machine_id !== null && machineStatus(props.training, ex().machine_id!) !== "found";
  // Swaps are saved against the open session, so wait until it has loaded.
  const canSwap = () => !!props.sessionId && logged().length === 0 && !stopped();

  async function cantFind() {
    await markMissing(props.training, ex().machine_id!);
    setSwapping("not_found");
  }

  async function log(rir: number | null) {
    const n = setNo();
    const reps = count();
    await logSet(props.profile, props.sessionId, ex().id, ex().pattern, n, props.item.load, reps, rir);
    setMessage(null);
    if (n === 1 && calibrating()) {
      const next = await calibrateAfterSet1(props.profile, ex().id, props.item.load, props.item.kind, { reps, rir, formBroke: formBroke() });
      setMessage(next === props.item.load ? calibrationMove.keep : next === "bodyweight" || (typeof next === "number" && typeof props.item.load === "number" && next > props.item.load) ? calibrationMove.up : calibrationMove.down);
    }
    setFormBroke(false);
    setRir(null);
    if (n < props.item.sets) setRestEnds(Date.now() + REST_MIN_S * 1000);
  }

  const changeLoad = async (to: Load) => saveLoad(props.profile, ex().id, to, false);

  async function stop() {
    await stopExerciseForPain(props.profile, props.sessionId, ex().id);
    setStopped(true);
    props.onStopped?.();
  }

  const aim = () => (timed() ? `${target().seconds} seconds` : `${target().reps?.min} to ${target().reps?.max} reps`);
  const unit = () => (timed() ? "sec" : "reps");
  const setNos = () => Array.from({ length: Math.max(props.item.sets, logged().length) }, (_, i) => i + 1);
  // Sets are saved against the open session, so wait until it has loaded.
  const canLog = () => !!props.sessionId && (timed() || rir() !== null);

  return (
    <div class="flex flex-col gap-3">
      <div>
        <h2 class="text-xl font-bold">{ex().name}</h2>
        <Show when={props.item.machineName}>
          <p class="text-sm opacity-70">Machine: {props.item.machineName}</p>
        </Show>
        <p class="mt-1 text-sm">{ex().why}</p>
      </div>

      <Show when={props.item.retryMachine && !swapping()}>
        <span class="badge badge-info badge-soft">{swapCopy.retryMachine}</span>
      </Show>

      <Show when={gallery()} fallback={<ExerciseLoop exerciseId={ex().id} name={ex().name} />}>
        <Gallery exerciseId={ex().id} name={ex().name} />
      </Show>
      <div class="flex flex-wrap gap-2">
        <button type="button" class="btn btn-ghost btn-sm" onClick={() => setGallery(!gallery())}>
          {gallery() ? "Hide other angles" : "See other angles"}
        </button>
        <Show when={canSwap() && !swapping()}>
          <button type="button" class="btn btn-outline btn-sm" onClick={() => setSwapping("ask")}>
            Swap
          </button>
        </Show>
      </div>

      <Show when={canSwap() && machineUnconfirmed() && !swapping()}>
        <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3">
          <p class="font-semibold">{swapCopy.machineQuestion}</p>
          <div class="grid grid-cols-2 gap-2">
            <button type="button" class="btn btn-primary" onClick={() => void markFound(props.training, ex().machine_id!)}>
              Found it
            </button>
            <button type="button" class="btn btn-outline" onClick={() => void cantFind()}>
              Can't find it
            </button>
          </div>
        </div>
      </Show>

      <Show when={swapping()}>
        {(r) => (
          <SwapPanel
            profile={props.profile}
            sessionId={props.sessionId}
            item={props.item}
            training={props.training}
            kneeMode={props.kneeMode ?? false}
            initialReason={r() === "ask" ? undefined : (r() as SwapReason)}
            canMoveLater={props.canMoveLater ?? false}
            onMoveLater={() => props.onMoveLater?.()}
            onClose={() => setSwapping(null)}
          />
        )}
      </Show>

      <details class="collapse collapse-arrow rounded-box border border-base-300 bg-base-100" open={!done()}>
        <summary class="collapse-title min-h-0 py-2.5 font-semibold">Technique</summary>
        <ul class="collapse-content list-inside list-disc text-sm">{ex().cues.map((c) => <li>{c}</li>)}</ul>
      </details>

      <Show when={props.item.offerThrust}>
        <div class="alert alert-info alert-soft">
          <span>The bridge feels easy now. Ready for the hip thrust?</span>
          <button type="button" class="btn btn-sm" onClick={() => props.onChoose("glute", "hip_thrust")}>
            Try the hip thrust
          </button>
        </div>
      </Show>
      <Show when={ex().id === "hip_thrust"}>
        <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => props.onChoose("glute", "glute_bridge")}>
          Back to the bridge
        </button>
      </Show>

      {/* FB-014: the seat note and the partner question are occasional, so they sit folded. The saved seat note shows in the title. */}
      <details class="collapse collapse-arrow rounded-box border border-base-300 bg-base-100">
        <summary class="collapse-title min-h-0 py-2.5 text-sm">
          <span class="font-semibold">Seat setting & questions</span>
          <Show when={seat()}>
            <span class="opacity-70"> · {seat()}</span>
          </Show>
        </summary>
        <div class="collapse-content flex flex-col gap-2">
          <label class="flex flex-col gap-1">
            <span class="text-sm">Seat or pad setting</span>
            <input class="input w-full" placeholder="e.g. seat 4, pad 3" value={seat()} onChange={(e) => void saveSeatNote(props.profile, ex().id, e.currentTarget.value)} />
          </label>
          <UnsureBox profile={props.profile} exerciseId={ex().id} />
        </div>
      </details>

      {/* FB-014: one compact row per set (set, load, count, check), like a gym log. */}
      <div class="flex items-center justify-between gap-2">
        <p class="text-sm">
          <span class="font-semibold">{props.item.sets} sets</span>
          <span class="opacity-70"> · aim for {aim()}</span>
        </p>
        <Show when={!isBodyweightOnly(ex().id)}>
          <div class="flex items-center gap-1">
            <span class="sr-only">Load{timed() && target().per ? ` (per ${target().per})` : ""}</span>
            <div class="join">
              <button type="button" class="btn join-item btn-sm btn-square" aria-label="Lighter" onClick={() => void changeLoad(stepDown(props.item.load, props.item.kind))}>
                −
              </button>
              <span class="join-item flex items-center border border-base-300 px-2 text-sm font-bold whitespace-nowrap" aria-live="polite">
                {loadLabel(props.item.load)}
              </span>
              <button type="button" class="btn join-item btn-sm btn-square" aria-label="Heavier" onClick={() => void changeLoad(stepUp(props.item.load, props.item.kind))}>
                +
              </button>
            </div>
          </div>
        </Show>
      </div>
      <Show when={timed() && target().per}>
        <p class="-mt-2 text-xs opacity-70">Load is per {target().per}.</p>
      </Show>

      <ul class="flex flex-col gap-2" aria-label="Sets">
        <For each={setNos()}>
          {(n: number) => {
            const row = () => logged().find((x) => x.set_no === n);
            const active = () => !done() && !row() && n === setNo();
            return (
              <li class={`grid grid-cols-[3.25rem_1fr_auto_2.75rem] items-center gap-2 rounded-box px-2 py-1 ${active() ? "bg-base-200" : ""}`}>
                <span class="text-sm font-semibold">Set {n}</span>
                <span class="truncate text-sm opacity-70">{row() ? loadLabel(row()!.weight_kg ?? "bodyweight") : loadLabel(props.item.load)}</span>
                <Show
                  when={active()}
                  fallback={
                    <span class={`text-right text-sm ${row() ? "font-semibold" : "opacity-50"}`}>
                      {row() ? `${row()!.reps} ${unit()}` : "–"}
                    </span>
                  }
                >
                  <div class="join">
                    <button type="button" class="btn join-item btn-sm btn-square" aria-label={timed() ? "Fewer seconds" : "Fewer reps"} onClick={() => setCount(Math.max(1, count() - 1))}>
                      −
                    </button>
                    <span class="join-item flex w-14 items-center justify-center border border-base-300 text-sm" aria-live="polite">
                      <strong>{count()}</strong>&nbsp;<span class="opacity-70">{unit()}</span>
                    </span>
                    <button type="button" class="btn join-item btn-sm btn-square" aria-label={timed() ? "More seconds" : "More reps"} onClick={() => setCount(count() + 1)}>
                      +
                    </button>
                  </div>
                </Show>
                <Show
                  when={active()}
                  fallback={
                    <span
                      role="img"
                      class={`btn btn-sm btn-square pointer-events-none ${row() ? "btn-success" : "btn-ghost opacity-40"}`}
                      aria-label={row() ? `Set ${n} logged` : `Set ${n}`}
                    >
                      ✓
                    </span>
                  }
                >
                  <button
                    type="button"
                    class={`btn btn-sm btn-square ${canLog() ? "btn-primary" : "btn-outline"}`}
                    aria-label={`Log set ${n}`}
                    disabled={!canLog()}
                    onClick={() => void log(timed() ? null : rir())}
                  >
                    ✓
                  </button>
                </Show>
              </li>
            );
          }}
        </For>
      </ul>

      <Show when={!done()}>
        <Show when={!timed()}>
          {/* FB-014: one compact segmented row instead of six big buttons. Pick, then tap the check. */}
          <div class="flex flex-col gap-1">
            <p class="text-sm">
              <span class="font-semibold">Reps left in the tank</span>
              <Show when={rir() === null}>
                <span class="opacity-70"> · pick, then tap ✓</span>
              </Show>
            </p>
            <div class="join w-full" role="group" aria-label="Reps left">
              {RIR.map((n) => (
                <button
                  type="button"
                  class={`btn join-item btn-sm flex-1 ${rir() === n ? "btn-primary" : ""}`}
                  aria-pressed={String(rir() === n) as "true" | "false"}
                  onClick={() => setRir(n)}
                >
                  {n === 5 ? "5+" : n}
                </button>
              ))}
            </div>
          </div>
          <Show when={calibrating() && setNo() === 1}>
            <label class="label flex w-full cursor-pointer justify-between text-sm">
              <span>My form broke down</span>
              <input type="checkbox" class="toggle toggle-sm" checked={formBroke()} onChange={(e) => setFormBroke(e.currentTarget.checked)} />
            </label>
          </Show>
        </Show>
        <Show when={restLeft() > 0}>
          <div class="flex items-center justify-between gap-2 rounded-box bg-base-200 px-3 py-2" role="timer" aria-live="off">
            <div class="text-sm">
              <p>
                <span class="opacity-70">Rest</span> <strong class="text-lg">{restLeft()} s</strong>
              </p>
              <p class="opacity-70">
                Next: set {setNo()} at {loadLabel(props.item.load)}
              </p>
            </div>
            <button type="button" class="btn btn-outline btn-sm" onClick={() => setRestEnds(null)}>
              Skip rest
            </button>
          </div>
        </Show>
        <Show when={message()}>
          <p class="text-sm">{message()}</p>
        </Show>
        <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => void stop()}>
          Sharp pain? Stop this exercise
        </button>
      </Show>
      <Show when={done()}>
        <DoneBlock stopped={stopped()} onNext={props.onNext} />
      </Show>
    </div>
  );
}

function DoneBlock(props: { stopped: boolean; onNext: () => void }) {
  return (
    <div class="flex flex-col gap-2">
      <p class="text-sm">{props.stopped ? "Stopped. Good call. Next time we'll ease the weight." : "All sets done."}</p>
      <button type="button" class="btn btn-primary w-full" onClick={props.onNext}>
        Next exercise
      </button>
    </div>
  );
}
