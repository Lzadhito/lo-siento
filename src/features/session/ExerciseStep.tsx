import { createSignal, For, onCleanup, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile, SetLog } from "../../data/types";
import { REST_MIN_S } from "../../domain/constants";
import { restRemaining } from "../../domain/session/session";
import { afterSet, applyMove, isCalibrating, kgOf, parseLoad, stepDown, stepUp, type Load, type Move } from "../../domain/progression/progression";
import { barIncluded, calibrationMove, goalText, guideCopy, ownWeightHint, platesOnly } from "../safety/copy";
import { editSet, logSet, saveLoad, stopExerciseForPain } from "./actions";
import { loadLabel } from "./FinishStep";
import { isBodyweightOnly, isTimed, type PlanItem } from "./plan";
import { loadFromKg, sessionsDoneOn, setsInSession, type Training } from "./history";
import type { LastSet } from "../../domain/progression/guide";
import { KgStepper } from "./KgStepper";
import { SetEditor } from "./SetEditor";
import { ScaleRow } from "./ScaleRow";
import { BackChip } from "./BackChip";
import { SwapDialog } from "./SwapDialog";
import { ExercisePhoto } from "./Media";
import { focusFor } from "../../content";
import type { Avoid } from "../../domain/safety/safety";

type Props = {
  profile: Profile;
  sessionId: string;
  item: PlanItem;
  training: Training;
  /** When the rest after this exercise's last logged set ends; null when no rest is running for it (FB-041). */
  restEnds: number | null;
  /** Start a rest (an end time) or end the one that is running, whichever exercise it was for. */
  onRest: (ends: number | null) => void;
  onNext: () => void;
  onChoose: (slot: string, exerciseId: string) => void;
  kneeMode?: boolean;
  restLegs?: boolean;
  avoid?: Avoid;
  /** The other exercises in today's session, so a swap doesn't offer them twice. */
  taken?: readonly string[];
  /** There is another exercise after this one to do first. */
  canMoveLater?: boolean;
  onMoveLater?: () => void;
  /** Stopped for pain: the section counts as done. */
  onStopped?: () => void;
  /** The set count for today changed ("+ Set" or "− Set"), so the section may be done, or not any more. */
  onSetsChange?: (sets: number) => void;
};

/** Exercises whose weight was set by hand, per session. Outside the card, so leaving the page and coming back keeps it. */
const ownWeight = new Set<string>();

const RIR = [0, 1, 2, 3, 4, 5];

/** One load exercise card: technique, then one compact row per set (FB-014) with a rest timer between. */
export function ExerciseStep(props: Props) {
  const ex = () => props.item.exercise;
  const timed = () => isTimed(ex());
  const target = () => props.item.target;
  const defaultCount = () => (timed() ? (target().seconds ?? 30) : (target().reps?.min ?? 10));

  /** The reps the person set by hand; until then a set starts where the same set was last time (FB-016). */
  const [picked, setCount] = createSignal<number | null>(null);
  const count = () => picked() ?? props.item.startReps[setNo() - 1] ?? props.item.startReps.at(-1) ?? defaultCount();
  const [formBroke, setFormBroke] = createSignal(false);
  const [rir, setRir] = createSignal<number | null>(null);
  const [now, setNow] = createSignal(Date.now());
  const [message, setMessage] = createSignal<string | null>(null);
  const [stopped, setStopped] = createSignal(false);
  const [swapping, setSwapping] = createSignal(false);
  /** FB-042: the logged set that is open for a correction. */
  const [editing, setEditing] = createSignal<number | null>(null);
  /** FB-014, FB-034: "+ Set" and "− Set" change today only. Below zero means fewer sets than planned. */
  const [extra, setExtra] = createSignal(0);
  const total = () => props.item.sets + extra();
  /**
   * FB-046: every set has its own weight. A change to a set also goes to the sets after it, up to the next one that
   * was changed itself. Changes are held here right away and saved behind it: the saved value only comes back a moment
   * later, and typing a weight then tapping ✓ straight away must log the new one (FB-035).
   */
  const [picks, setPicks] = createSignal<Record<number, Load>>({});
  const loadOf = (n: number): Load => {
    for (let i = n; i > 0; i--) {
      const own = picks()[i];
      if (own !== undefined) return own;
    }
    return props.item.load;
  };
  /** The weight of the set to do now. */
  const load = () => loadOf(setNo());
  const [own, setOwn] = createSignal(false);
  const ownKey = () => `${props.sessionId}:${ex().id}`;
  const [loadHint, setLoadHint] = createSignal<{ set: number; text: string } | null>(null);
  let saving: Promise<unknown> = Promise.resolve();
  /** The last set number sent to be saved, so a double tap on ✓ can't log the same set twice. */
  let sent = 0;

  // The timer stores an end time, so it stays right even if the screen sleeps.
  const tick = setInterval(() => setNow(Date.now()), 250);
  onCleanup(() => clearInterval(tick));

  const logged = () => setsInSession(props.training, props.sessionId, ex().id);
  const done = () => stopped() || logged().length >= total();
  const setNo = () => logged().length + 1;
  const restLeft = () => restRemaining(props.restEnds, now());
  const calibrating = () => isCalibrating(sessionsDoneOn(props.training, ex().id)) && !isBodyweightOnly(ex().id) && !timed();
  // Swaps are saved against the open session, so wait until it has loaded.
  const canSwap = () => !!props.sessionId && logged().length === 0 && !stopped();


  /** FB-033: reps left is optional. Not answered is saved as null, which never raises the weight (RULES.md). */
  async function log(rir: number | null) {
    const n = setNo();
    if (n <= sent) return;
    sent = n;
    const reps = count();
    const used = load();
    const planned = loadOf(n + 1);
    const move = n < total() ? moveAfter(n, used, reps, rir, formBroke()) : null;
    try {
      await logSet(props.profile, props.sessionId, ex().id, ex().pattern, n, used, reps, rir);
    } catch (e) {
      sent = n - 1;
      throw e;
    }
    setMessage(null);
    const next = move ? applyMove(used, props.item.kind, move) : used;
    if (move && isOwn()) {
      if (move !== "keep" && planned === used && next !== used) setMessage(ownWeightHint[move]);
      if (planned !== used) save(planned);
    } else if (next !== used) {
      setPicks({ ...picks(), [n + 1]: next });
      save(next);
      setMessage(calibrationMove[move!]);
    } else if (move && calibrating() && n === 1) setMessage(calibrationMove.keep);
    setFormBroke(false);
    setRir(null);
    // With history each set has its own start; without it, what was picked carries on to the next set.
    if (props.item.last) setCount(null);
    // Up to date first, or the bar would open at 61 s.
    setNow(Date.now());
    // The last set ends any rest still running for another exercise.
    props.onRest(n < total() ? Date.now() + REST_MIN_S * 1000 : null);
  }

  /** FB-045: a set that was clearly too heavy or too light moves the next one. Null when the app leaves this weight alone. */
  function moveAfter(n: number, load: Load, reps: number, rir: number | null, broke: boolean): Move | null {
    if (!props.item.automatic || timed()) return null;
    const earlier = logged().filter((s) => s.set_no < n).map((s) => s.weight_kg ?? 0);
    const raised = earlier.some((kg) => kg < Math.max(kgOf(load), ...earlier));
    return afterSet({ load, kind: props.item.kind, reps, rir, formBroke: broke, calibrating: calibrating(), raised, held: props.item.held });
  }
  const loadAfter = (s: SetLog, used: Load, reps: number): Load => {
    const move = isOwn() ? null : moveAfter(s.set_no, used, reps, s.reps_in_reserve, false);
    return move ? applyMove(used, props.item.kind, move) : used;
  };

  /**
   * FB-042: a wrong kg or reps in the last logged set also gave the sets still to log their weight, so they follow the
   * correction. A weight the person picked after that set is left alone, and so is everything when an older set is corrected.
   */
  async function correct(row: SetLog, to: Load, reps: number) {
    const from = loadFromKg(row.weight_kg) ?? "bodyweight";
    const follows = row.set_no === logged().length && load() === loadAfter(row, from, row.reps);
    const next = loadAfter(row, to, reps);
    await editSet(row.id, to, reps);
    if (follows && next !== load()) {
      setLoad(row.set_no + 1, next);
      // What was said about the weight was based on the wrong numbers.
      setMessage(null);
    }
    setEditing(null);
  }

  /** Keeps the current set's weight, so the session can be picked up again. One save at a time: two at once could each create the exercise's settings row. */
  const save = (to: Load) => {
    const id = ex().id;
    saving = saving.then(() => saveLoad(props.profile, id, to, false));
  };
  /** FB-045: once the person picks a weight for this exercise today, no set changes it. */
  const isOwn = () => own() || ownWeight.has(ownKey());
  const changeLoad = (n: number, to: Load) => {
    setLoadHint(null);
    if (to === loadOf(n)) return;
    ownWeight.add(ownKey());
    setOwn(true);
    setLoad(n, to);
  };
  const setLoad = (n: number, to: Load) => {
    setPicks({ ...picks(), [n]: to });
    // A later set's weight is saved once that set is up.
    if (n === setNo()) save(to);
  };
  const kgText = (n: number) => (loadOf(n) === "bodyweight" ? "" : String(loadOf(n)));
  const typeLoad = (n: number, input: HTMLInputElement) => {
    const to = input.value.trim() === "" ? loadOf(n) : parseLoad(input.value, props.item.kind);
    if (to !== null) changeLoad(n, to);
    else setLoadHint({ set: n, text: `Try a number like 7.5. Still at ${loadLabel(loadOf(n))}.` });
    // Show the weight as it's kept: "7,50" becomes 7.5, and something unusable goes back.
    const shown = to ?? loadOf(n);
    input.value = shown === "bodyweight" ? "" : String(shown);
  };

  const changeSets = (by: 1 | -1) => {
    const next = total() + by;
    setExtra(extra() + by);
    props.onSetsChange?.(next);
  };
  /** Logged sets are never taken away, and one set always stays. */
  const canRemoveSet = () => total() > Math.max(1, logged().length);

  async function stop() {
    await stopExerciseForPain(props.profile, props.sessionId, ex().id);
    setStopped(true);
    if (props.restEnds !== null) props.onRest(null);
    props.onStopped?.();
  }

  const aim = () => {
    const g = props.item.goal;
    if (g) return goalText("each" in g ? { each: setNos().map((n) => g.each[n - 1] ?? g.each.at(-1)!) } : g, unit());
    if (timed()) return `aim for ${target().seconds} seconds`;
    return `aim for ${target().reps?.min} to ${props.item.automatic ? props.item.top : target().reps?.max} reps`;
  };
  const unit = () => (timed() ? "sec" : "reps");
  const setNos = () => Array.from({ length: Math.max(total(), logged().length) }, (_, i) => i + 1);
  // Sets are saved against the open session, so wait until it has loaded.
  const canLog = () => !!props.sessionId;

  return (
    <div class="flex flex-col gap-3">
      {/* FB-014: the muscle it works is the title; the exercise name sits below with the swap icon beside it. */}
      <div>
        <h2 class="text-xl font-bold">{focusFor(ex()) ?? ex().name}</h2>
        <div class="flex items-center gap-1">
          <p class="font-semibold">{ex().name}</p>
          <Show when={canSwap()}>
            <button type="button" class="btn ml-auto h-11 shrink-0" onClick={() => setSwapping(true)}>
              <svg viewBox="0 0 24 24" class="size-6" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M7 4 3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7" />
              </svg>
              Swap
            </button>
          </Show>
        </div>
        <BackChip exercise={ex()} />
        <Show when={props.item.machineName}>
          <p class="text-sm opacity-70">Machine: {props.item.machineName}</p>
        </Show>
        <p class="mt-1 text-sm">{ex().why}</p>
      </div>

      <ExercisePhoto exerciseId={ex().id} name={ex().name} />

      <Show when={swapping()}>
        <SwapDialog
          profile={props.profile}
          sessionId={props.sessionId}
          item={props.item}
          training={props.training}
          kneeMode={props.kneeMode ?? false}
          restLegs={props.restLegs}
          avoid={props.avoid}
          taken={props.taken}
          canMoveLater={props.canMoveLater ?? false}
          onMoveLater={() => props.onMoveLater?.()}
          onClose={() => setSwapping(false)}
        />
      </Show>

      <details class="collapse collapse-arrow rounded-box border border-base-300 bg-base-100" open={!done()}>
        <summary class="collapse-title min-h-0 py-2.5 font-semibold">Technique</summary>
        <ul class="collapse-content list-inside list-disc text-sm">{ex().cues.map((c) => <li>{c}</li>)}</ul>
      </details>

      <Show when={props.item.offerThrust}>
        <div class="alert alert-info alert-soft text-base-content">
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

      <Show when={props.item.pushed}>
        <p class="text-sm font-semibold">Extra set: {focusFor(ex())} still feels weak.</p>
      </Show>

      <LoadGuide item={props.item} load={load()} />

      {/* FB-014: one compact row per set (set, load, count, check), like a gym log. */}
      <p class="text-sm">
        <span class="font-semibold">{total()} {total() === 1 ? "set" : "sets"}</span>
        <span class="opacity-70"> · {aim()}</span>
      </p>
      <Show when={props.item.kind === "barbell" && !isBodyweightOnly(ex().id) && load() !== "bodyweight"}>
        <p class="-mt-2 text-xs opacity-70">{barIncluded}</p>
      </Show>
      <Show when={ex().machine_id === "smith_machine"}>
        <p class="-mt-2 text-xs opacity-70">{platesOnly}</p>
      </Show>
      <Show when={timed() && target().per}>
        <p class="-mt-2 text-xs opacity-70">Load is per {target().per}.</p>
      </Show>

      <ul class="flex flex-col gap-2" aria-label="Sets">
        <For each={setNos()}>
          {(n: number) => {
            const row = () => logged().find((x) => x.set_no === n);
            const active = () => !done() && !row() && n === setNo();
            const kg = () => (
              <Show when={!isBodyweightOnly(ex().id)} fallback={<span class="text-sm opacity-70">{loadLabel(loadOf(n))}</span>}>
                <KgStepper
                  of={`Set ${n}`}
                  text={kgText(n)}
                  small={!active()}
                  onLighter={() => changeLoad(n, stepDown(loadOf(n), props.item.kind))}
                  onHeavier={() => changeLoad(n, stepUp(loadOf(n), props.item.kind))}
                  onChange={(input) => typeLoad(n, input)}
                />
              </Show>
            );
            const step = () => (
              <li class={`flex items-center gap-2 rounded-box px-2 ${active() ? "bg-base-200 py-2" : "py-1"}`}>
                <span class="w-10 shrink-0 text-sm font-semibold">Set {n}</span>
                {/* FB-046: kg above reps for the set to do now, so both have room for big buttons on a phone. */}
                <div class="flex min-w-0 flex-1 flex-col gap-2">
                  {kg()}
                  <Show when={active()}>
                    <div class="join w-full">
                      <button type="button" class="btn btn-square join-item shrink-0" aria-label={timed() ? "Fewer seconds" : "Fewer reps"} onClick={() => setCount(Math.max(1, count() - 1))}>
                        −
                      </button>
                      <span class="join-item flex min-w-0 flex-1 items-center justify-center border border-base-300 bg-base-100 text-sm" aria-live="polite">
                        <strong class="text-base">{count()}</strong>&nbsp;<span class="opacity-70">{unit()}</span>
                      </span>
                      <button type="button" class="btn btn-square join-item shrink-0" aria-label={timed() ? "More seconds" : "More reps"} onClick={() => setCount(count() + 1)}>
                        +
                      </button>
                    </div>
                  </Show>
                  <Show when={loadHint()?.set === n}>
                    <p class="text-sm" role="status">
                      {loadHint()!.text}
                    </p>
                  </Show>
                </div>
                <Show
                  when={active()}
                  fallback={
                    <span role="img" class="btn btn-sm btn-square btn-ghost pointer-events-none opacity-40" aria-label={`Set ${n}`}>
                      ✓
                    </span>
                  }
                >
                  <button
                    type="button"
                    class={`btn btn-lg btn-square shrink-0 ${canLog() ? "btn-primary" : "btn-outline"}`}
                    aria-label={`Log set ${n}`}
                    disabled={!canLog()}
                    onClick={() => void log(timed() ? null : rir())}
                  >
                    ✓
                  </button>
                </Show>
              </li>
            );
            return (
              <Show when={row()} fallback={step()}>
                {(r) => (
                  <li>
                    <Show
                      when={editing() === n}
                      fallback={
                        // FB-042: a checked set opens for a correction, wherever it's tapped.
                        <button
                          type="button"
                          class="grid min-h-11 w-full grid-cols-[2.75rem_1fr_auto_1rem_2.25rem] items-center gap-1.5 rounded-box px-2 py-1 text-left"
                          aria-label={`Set ${n} logged: ${loadLabel(r().weight_kg ?? "bodyweight")}, ${r().reps} ${unit()}. Edit`}
                          onClick={() => setEditing(n)}
                        >
                          <span class="text-sm font-semibold">Set {n}</span>
                          <span class="truncate text-sm opacity-70">{loadLabel(r().weight_kg ?? "bodyweight")}</span>
                          <span class="text-right text-sm font-semibold">
                            {r().reps} {unit()}
                          </span>
                          <svg viewBox="0 0 24 24" class="size-4 opacity-70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                            <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                          </svg>
                          <span class="btn btn-sm btn-square btn-success pointer-events-none" aria-hidden="true">
                            ✓
                          </span>
                        </button>
                      }
                    >
                      <SetEditor
                        setNo={n}
                        load={loadFromKg(r().weight_kg) ?? "bodyweight"}
                        reps={r().reps}
                        kind={props.item.kind}
                        timed={timed()}
                        noLoad={isBodyweightOnly(ex().id)}
                        onSave={(load, reps) => correct(r(), load, reps)}
                        onCancel={() => setEditing(null)}
                      />
                    </Show>
                  </li>
                )}
              </Show>
            );
          }}
        </For>
      </ul>
      <Show when={!stopped()}>
        <div class="flex justify-end gap-2">
          <button type="button" class="btn btn-sm btn-circle btn-secondary" aria-label="Remove a set" disabled={!canRemoveSet()} onClick={() => changeSets(-1)}>
            −
          </button>
          <button type="button" class="btn btn-sm btn-circle btn-accent" aria-label="Add a set" onClick={() => changeSets(1)}>
            +
          </button>
        </div>
      </Show>

      <Show when={!done()}>
        <Show when={!timed()}>
          {/* FB-014: one compact segmented row instead of six big buttons. Optional since FB-033. */}
          <div class="flex flex-col gap-1">
            <p class="text-sm">
              <span class="font-semibold">Reps left in the tank</span>
              <span class="opacity-70"> · optional, helps set your next weight</span>
            </p>
            <ScaleRow label="Reps left" numbers={RIR} value={rir()} onPick={setRir} text={(n) => (n === 5 ? "5+" : String(n))} />
          </div>
          <Show when={calibrating()}>
            <label class="label flex w-full cursor-pointer justify-between text-sm">
              <span>My form broke down</span>
              <input type="checkbox" class="toggle toggle-sm" checked={formBroke()} onChange={(e) => setFormBroke(e.currentTarget.checked)} />
            </label>
          </Show>
        </Show>
        <Show when={message()}>
          <p class="text-sm">{message()}</p>
        </Show>
        <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => void stop()}>
          Sharp pain? Stop this exercise
        </button>
      </Show>
      <Show when={!done() && restLeft() > 0}>
        <RestBar left={restLeft()} exercise={ex().name} next={`Next: set ${setNo()} at ${loadLabel(load())}`} onSkip={() => props.onRest(null)} />
      </Show>
      <Show when={done()}>
        <DoneBlock stopped={stopped()} onNext={props.onNext} />
      </Show>
    </div>
  );
}

/**
 * FB-041: the rest between sets, full width at the bottom of the screen, so it stays in view while scrolling.
 * In a Portal: a card keeps a transform after its pop animation, which would trap this fixed bar inside it.
 */
function RestBar(props: { left: number; exercise: string; next: string; onSkip: () => void }) {
  return (
    <Portal>
      <div
        class="fixed inset-x-0 bottom-0 z-20 flex items-center gap-3 bg-neutral px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-neutral-content shadow-lg"
        role="timer"
        aria-label="Rest"
        aria-live="off"
      >
        <div class="w-14 shrink-0">
          <p class="text-xs">Rest</p>
          <strong class="text-2xl leading-none tabular-nums">{props.left} s</strong>
        </div>
        <div class="min-w-0 flex-1 text-sm">
          <p class="truncate font-semibold">{props.next}</p>
          <p class="truncate">{props.exercise}</p>
        </div>
        <button type="button" class="btn h-11 shrink-0" onClick={props.onSkip}>
          Skip rest
        </button>
      </div>
    </Portal>
  );
}

/** "20 kg, 12, 11", or "20 kg, 12, 12 · 17.5 kg, 10" when the sets had different weights (FB-046). */
function lastTime(sets: LastSet[]): string {
  const groups: { load: Load; reps: number[] }[] = [];
  for (const s of sets) {
    const g = groups.at(-1);
    if (g?.load === s.load) g.reps.push(s.reps);
    else groups.push({ load: s.load, reps: [s.reps] });
  }
  return groups.map((g) => `${loadLabel(g.load)}, ${g.reps.join(", ")}`).join(" · ");
}

/** FB-017: what was done last time, today's weight, and why. */
function LoadGuide(props: { item: PlanItem; load: Load }) {
  const timed = () => isTimed(props.item.exercise);
  // A first carry starts at its own weight, and the bridge has none, so there is nothing to say.
  const silent = () => props.item.guide === "first" && (timed() || isBodyweightOnly(props.item.exercise.id));
  return (
    <Show when={!silent()}>
      <div class="rounded-box bg-base-200 px-3 py-2 text-sm" data-testid="load-guide">
        <Show when={props.item.last}>
          {(last) => (
            <p>
              <span class="font-semibold">Last time:</span> {lastTime(last())} {timed() ? "sec" : "reps"}
            </p>
          )}
        </Show>
        <p>
          <Show when={props.item.last}>
            <span class="font-semibold">Today:</span> {loadLabel(props.load)}.{" "}
          </Show>
          {guideCopy[props.item.guide]}
        </p>
      </div>
    </Show>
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
