import { createSignal, onCleanup, Show } from "solid-js";
import type { Profile } from "../../data/types";
import { REST_MIN_S } from "../../domain/constants";
import { restRemaining } from "../../domain/session/session";
import { isCalibrating, stepDown, stepUp, type Load } from "../../domain/progression/progression";
import { calibrationMove } from "../safety/copy";
import { calibrateAfterSet1, logSet, saveLoad, saveSeatNote, stopExerciseForPain } from "./actions";
import { loadLabel } from "./FinishStep";
import { isBodyweightOnly, isTimed, type PlanItem } from "./plan";
import { machineStatus, sessionsDoneOn, setsInSession, settingFor, type Training } from "./history";
import { Gallery, SwapPanel } from "./SwapPanel";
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
};

const RIR = [0, 1, 2, 3, 4, 5];

/** One load exercise: technique, load, then set by set with a rest timer between. */
export function ExerciseStep(props: Props) {
  const ex = () => props.item.exercise;
  const timed = () => isTimed(ex());
  const target = () => props.item.target;
  const defaultCount = () => (timed() ? (target().seconds ?? 30) : (target().reps?.min ?? 10));

  const [count, setCount] = createSignal(defaultCount());
  const [formBroke, setFormBroke] = createSignal(false);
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
    if (n < props.item.sets) setRestEnds(Date.now() + REST_MIN_S * 1000);
  }

  const changeLoad = async (to: Load) => saveLoad(props.profile, ex().id, to, false);

  async function stop() {
    await stopExerciseForPain(props.profile, props.sessionId, ex().id);
    setStopped(true);
  }

  return (
    <div class="flex flex-col gap-3">
      <div>
        <h2 class="text-xl font-bold">{ex().name}</h2>
        <Show when={props.item.machineName}>
          <p class="text-sm opacity-70">Machine: {props.item.machineName}</p>
        </Show>
        <p class="mt-1">{ex().why}</p>
      </div>

      <Show when={props.item.retryMachine && !swapping()}>
        <span class="badge badge-info badge-soft">{swapCopy.retryMachine}</span>
      </Show>

      <Show
        when={gallery()}
        fallback={
          <div class="flex h-24 items-center justify-center rounded-box bg-base-200 text-sm opacity-70" role="img" aria-label="Photo coming soon">
            Photo coming soon
          </div>
        }
      >
        <Gallery name={ex().name} />
      </Show>
      <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => setGallery(!gallery())}>
        {gallery() ? "Hide other angles" : "See other angles"}
      </button>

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
      <Show when={canSwap() && !swapping()}>
        <button type="button" class="btn btn-outline self-start" onClick={() => setSwapping("ask")}>
          Swap
        </button>
      </Show>

      <details class="collapse collapse-arrow rounded-box border border-base-300" open>
        <summary class="collapse-title font-semibold">Technique</summary>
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

      <UnsureBox profile={props.profile} exerciseId={ex().id} />

      <label class="floating-label">
        <span>Seat or pad setting</span>
        <input class="input input-lg w-full" placeholder="e.g. seat 4, pad 3" value={seat()} onChange={(e) => void saveSeatNote(props.profile, ex().id, e.currentTarget.value)} />
      </label>

      <div class="flex items-center justify-between rounded-box border border-base-300 p-3">
        <div>
          <p class="text-sm opacity-70">Load{timed() && target().per ? ` (per ${target().per})` : ""}</p>
          <p class="text-2xl font-bold">{loadLabel(props.item.load)}</p>
        </div>
        <Show when={!isBodyweightOnly(ex().id)}>
          <div class="join">
            <button type="button" class="btn join-item btn-lg" aria-label="Lighter" onClick={() => void changeLoad(stepDown(props.item.load, props.item.kind))}>
              −
            </button>
            <button type="button" class="btn join-item btn-lg" aria-label="Heavier" onClick={() => void changeLoad(stepUp(props.item.load, props.item.kind))}>
              +
            </button>
          </div>
        </Show>
      </div>

      <Show when={!done()} fallback={<DoneBlock stopped={stopped()} onNext={props.onNext} />}>
        <Show
          when={restLeft() > 0}
          fallback={
            <div class="flex flex-col gap-3">
              <p class="font-semibold">
                Set {setNo()} of {props.item.sets}
                <span class="font-normal opacity-70">
                  {" "}
                  · aim for {timed() ? `${target().seconds} seconds` : `${target().reps?.min} to ${target().reps?.max} reps`}
                </span>
              </p>
              <div class="flex items-center justify-between rounded-box border border-base-300 p-2">
                <button type="button" class="btn btn-lg" aria-label={timed() ? "Fewer seconds" : "Fewer reps"} onClick={() => setCount(Math.max(1, count() - 1))}>
                  −
                </button>
                <span class="text-3xl font-bold" aria-live="polite">
                  {count()} <span class="text-base font-normal">{timed() ? "sec" : "reps"}</span>
                </span>
                <button type="button" class="btn btn-lg" aria-label={timed() ? "More seconds" : "More reps"} onClick={() => setCount(count() + 1)}>
                  +
                </button>
              </div>
              <Show
                when={!timed()}
                fallback={
                  <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => void log(null)}>
                    Log set
                  </button>
                }
              >
                <p class="font-semibold">How many more could you do?</p>
                <div class="grid grid-cols-3 gap-2" role="group" aria-label="Reps left">
                  {RIR.map((n) => (
                    <button type="button" class="btn btn-primary btn-lg" onClick={() => void log(n)}>
                      {n === 5 ? "5+" : n}
                    </button>
                  ))}
                </div>
                <Show when={calibrating() && setNo() === 1}>
                  <label class="label flex w-full cursor-pointer justify-between">
                    <span>My form broke down</span>
                    <input type="checkbox" class="toggle" checked={formBroke()} onChange={(e) => setFormBroke(e.currentTarget.checked)} />
                  </label>
                </Show>
              </Show>
              <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => void stop()}>
                Sharp pain? Stop this exercise
              </button>
            </div>
          }
        >
          <div class="flex flex-col items-center gap-2 rounded-box bg-base-200 p-4" role="timer" aria-live="off">
            <p class="text-sm opacity-70">Rest</p>
            <p class="text-4xl font-bold">{restLeft()} s</p>
            <p class="text-sm">
              Next: set {setNo()} of {props.item.sets} at {loadLabel(props.item.load)}
            </p>
            <Show when={message()}>
              <p class="text-sm">{message()}</p>
            </Show>
            <button type="button" class="btn btn-outline" onClick={() => setRestEnds(null)}>
              Skip rest
            </button>
          </div>
        </Show>
      </Show>
    </div>
  );
}

function DoneBlock(props: { stopped: boolean; onNext: () => void }) {
  return (
    <div class="flex flex-col gap-3">
      <p>{props.stopped ? "Stopped. Good call. Next time we'll ease the weight." : "All sets done."}</p>
      <button type="button" class="btn btn-primary btn-lg w-full" onClick={props.onNext}>
        Next exercise
      </button>
    </div>
  );
}
