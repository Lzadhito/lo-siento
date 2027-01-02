import { createEffect, createSignal, For, onCleanup, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile, SetLog } from "../../data/types";
import { REST_MIN_S } from "../../domain/constants";
import { answerAway, canAskAway, unlockSound } from "../timer/alerts";
import { SoundToggle } from "../timer/SoundToggle";
import { restRemaining } from "../../domain/session/session";
import { afterSet, applyMove, isCalibrating, kgOf, parseLoad, stepDown, stepUp, type Load, type Move } from "../../domain/progression/progression";
import { barIncluded, goalText, platesOnly } from "../safety/copy";
import { editSet, logSet, saveLoad, stopExerciseForPain } from "./actions";
import { loadLabel } from "./FinishStep";
import { isBodyweightOnly, isTimed, takesKg, type PlanItem } from "./plan";
import { loadFromKg, sessionsDoneOn, setsInSession, type Training } from "./history";
import type { LastSet } from "../../domain/progression/guide";
import { KgStepper, RepsStepper, setRow } from "./SetSteppers";
import { SetEditor } from "./SetEditor";
import { ScaleRow } from "./ScaleRow";
import { beat, roll, slideAway } from "../../app/motion";
import { BackChip } from "./BackChip";
import { SwapButton } from "./SwapButton";
import { SwapDialog } from "./SwapDialog";
import { ExercisePhoto } from "./Media";
import { partsOf } from "../../domain/session/workTimer";
import { StartTimer, TimerDrain, type StartWork } from "./WorkTimer";
import { LevelRow } from "../progress/StrengthLevels";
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
  /** FB-074: the countdown of this exercise is running. */
  working: boolean;
  onWork: StartWork;
  onCancelWork: () => void;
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
  const [stopped, setStopped] = createSignal(false);
  const [swapping, setSwapping] = createSignal(false);
  /** FB-042: the logged set that is open for a correction. */
  const [editing, setEditing] = createSignal<number | null>(null);
  /** FB-086: the set that was just logged, so only that row lights up, not the ones from before a reload. */
  const [fresh, setFresh] = createSignal<number | null>(null);
  let list: HTMLUListElement | undefined;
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
  // Swaps are saved against the open session, so wait until it has loaded. A running countdown would log the old exercise.
  const canSwap = () => !props.working && !!props.sessionId && logged().length === 0 && !stopped();


  /** FB-033: reps left is optional. Not answered is saved as null, which never raises the weight (RULES.md). */
  async function log(rir: number | null, reps = count(), endedAt?: number) {
    const n = setNo();
    if (n <= sent) return;
    sent = n;
    unlockSound(); // still inside the tap
    const used = load();
    const planned = loadOf(n + 1);
    const move = n < total() ? moveAfter(n, used, reps, rir, formBroke()) : null;
    setFresh(n);
    try {
      await logSet(props.profile, props.sessionId, ex().id, ex().pattern, n, used, reps, rir);
    } catch (e) {
      sent = n - 1;
      setFresh(null);
      throw e;
    }
    const next = move ? applyMove(used, props.item.kind, move) : used;
    if (move && isOwn()) {
      if (planned !== used) save(planned);
    } else if (next !== used) {
      setPicks({ ...picks(), [n + 1]: next });
      save(next);
    }
    setFormBroke(false);
    setRir(null);
    // With history each set has its own start; without it, what was picked carries on to the next set.
    if (props.item.last) setCount(null);
    // Up to date first, or the bar would open at 61 s.
    setNow(Date.now());
    // The last set ends any rest still running for another exercise.
    props.onRest(n < total() ? (endedAt ?? Date.now()) + REST_MIN_S * 1000 : null);
  }

  /** FB-074: the countdown aims for today's goal; the row keeps last time's number for a set checked by hand. */
  const holdSeconds = () => {
    const g = props.item.goal;
    return picked() ?? (g && "each" in g ? (g.each[setNo() - 1] ?? g.each.at(-1)) : undefined) ?? count();
  };
  const eachSide = () => target().per === "side";
  /** The set is logged when the time is up, so nobody has to put the weight down to tap ✓. */
  const startTimer = () =>
    props.onWork({
      id: ex().id,
      name: ex().name,
      parts: partsOf({ seconds: holdSeconds(), eachSide: eachSide(), ready: true }),
      onEnd: (seconds, endedAt) => {
        if (!done()) void log(null, seconds, endedAt);
      },
    });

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
    if (follows && next !== load()) setLoad(row.set_no + 1, next);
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
  /** − or + on a set: the sets after it that follow along roll too (FB-086). */
  const nudgeLoad = (n: number, to: Load, direction: 1 | -1) => {
    const follow: number[] = [];
    if (to !== loadOf(n)) for (let i = n + 1; i <= total() && picks()[i] === undefined; i++) follow.push(i);
    changeLoad(n, to);
    for (const i of follow) roll(list?.children[i - 1]?.querySelector("input"), direction);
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
    if (logged().length >= next) props.onCancelWork();
    // The set this rest was for is gone.
    if (props.restEnds !== null && logged().length >= next) props.onRest(null);
  };
  /** Logged sets are never taken away, and one set always stays. */
  const canRemoveSet = () => total() > Math.max(1, logged().length);

  async function stop() {
    props.onCancelWork();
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
            <SwapButton onClick={() => setSwapping(true)} />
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

      <LevelRow training={props.training} exerciseId={ex().id} sessionId={props.sessionId} held={props.item.held} />

      <LastTime item={props.item} />

      {/* FB-014: one compact row per set (set, load, count, check), like a gym log. */}
      <p class="text-sm">
        <span class="font-semibold">{total()} {total() === 1 ? "set" : "sets"}</span>
        <span class={props.item.goal ? "font-semibold" : "opacity-70"}> · {aim()}</span>
      </p>
      <Show when={props.item.nextStep}>
        <p class="-mt-2 text-sm font-semibold">Next step: {props.item.nextStep}</p>
      </Show>
      <Show when={props.item.kind === "barbell" && !isBodyweightOnly(ex().id) && load() !== "bodyweight"}>
        <p class="-mt-2 text-xs opacity-70">{barIncluded}</p>
      </Show>
      <Show when={ex().machine_id === "smith_machine"}>
        <p class="-mt-2 text-xs opacity-70">{platesOnly}</p>
      </Show>
      <Show when={timed() && target().per}>
        <p class="-mt-2 text-xs opacity-70">Load is per {target().per}.</p>
      </Show>

      {/* The rows use the card's side padding too: a 360 px phone needs the room (FB-047). */}
      <div class={`${setRow} -mx-2 -mb-2 text-center text-xs opacity-70`} aria-hidden="true">
        <span>Set</span>
        <span>kg</span>
        <span>{timed() ? "Seconds" : "Reps"}</span>
        <span />
      </div>
      <ul ref={list} class="-mx-2 flex flex-col gap-2" aria-label="Sets">
        <For each={setNos()}>
          {(n: number) => {
            const row = () => logged().find((x) => x.set_no === n);
            const active = () => !done() && !row() && n === setNo();
            // FB-050: every exercise takes a weight, except core moves and hangs. Moves done without one start at "Body", and only the person adds kilos.
            const kg = () => (
              <Show when={takesKg(ex().id)} fallback={<span class="text-center text-sm opacity-70">Body</span>}>
                <KgStepper
                  of={`Set ${n}`}
                  text={kgText(n)}
                  onLighter={() => nudgeLoad(n, stepDown(loadOf(n), props.item.kind), -1)}
                  onHeavier={() => nudgeLoad(n, stepUp(loadOf(n), props.item.kind), 1)}
                  onChange={(input) => typeLoad(n, input)}
                />
              </Show>
            );
            const step = () => (
              <li class={`rounded-box ${active() ? "bg-base-200 py-1" : "py-0.5"} ${active() && fresh() === n - 1 ? "set-next" : ""}`}>
                <div class={setRow}>
                  <span class="text-center text-sm font-semibold">{n}</span>
                  {kg()}
                  <Show when={active()} fallback={<span class="text-center text-sm opacity-50">–</span>}>
                    <RepsStepper value={count()} timed={timed()} onChange={setCount} />
                  </Show>
                  <Show
                    when={active()}
                    fallback={
                      <span role="img" class="btn btn-circle btn-ghost size-8 min-h-0 pointer-events-none justify-self-center opacity-40" aria-label={`Set ${n}`}>
                        ✓
                      </span>
                    }
                  >
                    <button
                      type="button"
                      class={`btn btn-circle btn-step relative after:absolute after:-inset-2 after:content-[''] size-8 min-h-0 justify-self-center ${canLog() ? "btn-primary" : "btn-outline"}`}
                      aria-label={`Log set ${n}`}
                      disabled={!canLog()}
                      onClick={() => void log(timed() ? null : rir())}
                    >
                      ✓
                    </button>
                  </Show>
                </div>
                <Show when={active() && timed()}>
                  <div class="px-2 pt-2 pb-1">
                    <StartTimer seconds={holdSeconds()} eachSide={eachSide()} name={`set ${n}`} running={props.working} disabled={!canLog()} onStart={startTimer} />
                  </div>
                </Show>
                <Show when={loadHint()?.set === n}>
                  <p class="px-3 pt-1 text-sm" role="status">
                    {loadHint()!.text}
                  </p>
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
                          class={`${setRow} min-h-11 w-full rounded-box ${fresh() === n ? "set-logged" : ""}`}
                          aria-label={`Set ${n} logged: ${loadLabel(r().weight_kg ?? "bodyweight")}, ${r().reps} ${unit()}. Edit`}
                          onClick={() => {
                            setFresh(null); // closing the editor must not light the row up again
                            setEditing(n);
                          }}
                        >
                          <span class="text-center text-sm font-semibold">{n}</span>
                          <span class="text-center font-semibold">{r().weight_kg ?? "Body"}</span>
                          <span class="flex items-center justify-center gap-1.5 font-semibold">
                            {r().reps}
                            <svg viewBox="0 0 24 24" class="size-4 opacity-70" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
                            </svg>
                          </span>
                          <span class="btn btn-circle btn-step size-8 min-h-0 btn-success pointer-events-none justify-self-center" aria-hidden="true">
                            ✓
                          </span>
                        </button>
                      }
                    >
                      <SetEditor
                        takesKg={takesKg(ex().id)}
                        setNo={n}
                        load={loadFromKg(r().weight_kg) ?? "bodyweight"}
                        reps={r().reps}
                        kind={props.item.kind}
                        timed={timed()}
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
              <span class="opacity-70"> · optional</span>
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
        <button type="button" class="btn btn-ghost btn-sm self-start" onClick={() => void stop()}>
          Sharp pain? Stop this exercise
        </button>
      </Show>
      <Show when={!done() && restLeft() > 0}>
        <RestBar left={restLeft()} ends={props.restEnds!} exercise={ex().name} next={`Next: set ${setNo()} at ${loadLabel(load())}`} onSkip={() => props.onRest(null)} />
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
function RestBar(props: { left: number; ends: number; exercise: string; next: string; onSkip: () => void }) {
  const [asking, setAsking] = createSignal(canAskAway());
  const answer = (yes: boolean) => {
    setAsking(false);
    void answerAway(yes);
  };
  let bar: HTMLDivElement | undefined;
  let seconds: HTMLElement | undefined;
  createEffect(
    () => props.left,
    (left) => {
      if (left > 0 && left <= 3) beat(seconds);
    },
  );
  onCleanup(() => slideAway(bar));
  return (
    <Portal>
      <div
        ref={bar}
        class="timer-bar timer-bar-rest fixed inset-x-0 bottom-0 z-40 bg-neutral px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] text-neutral-content shadow-lg"
        role="timer"
        aria-label="Rest"
        aria-live="off"
      >
        <TimerDrain ends={props.ends} seconds={REST_MIN_S} />
        {/* FB-070: with the app off screen, only a notification can vibrate. */}
        <Show when={asking()}>
          <div class="mb-2 flex items-center gap-2 text-sm">
            <span class="min-w-0 flex-1">🔔 Buzz me outside the app too?</span>
            <button type="button" class="btn btn-ghost h-11 shrink-0 text-inherit!" onClick={() => answer(false)}>
              No
            </button>
            <button type="button" class="btn h-11 shrink-0" onClick={() => answer(true)}>
              Yes
            </button>
          </div>
        </Show>
        <div class="flex items-center gap-3">
          <div class="w-14 shrink-0">
            <p class="text-xs">Rest</p>
            <strong ref={seconds} class="inline-block text-2xl leading-none tabular-nums">{props.left} s</strong>
          </div>
          <div class="min-w-0 flex-1 text-sm">
            <p class="truncate font-semibold">{props.next}</p>
            <p class="truncate">{props.exercise}</p>
          </div>
          <SoundToggle />
          <button type="button" class="btn h-11 shrink-0" onClick={props.onSkip}>
            Skip rest
          </button>
        </div>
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

/** FB-017: what was done last time. Numbers only, no explanation. */
function LastTime(props: { item: PlanItem }) {
  return (
    <Show when={props.item.last}>
      {(last) => (
        <p class="text-sm" data-testid="last-time">
          <span class="font-semibold">Last time:</span> {lastTime(last())} {isTimed(props.item.exercise) ? "sec" : "reps"}
        </p>
      )}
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
