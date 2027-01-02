import { createSignal, For, onCleanup, Show } from "solid-js";
import { findMove } from "../../content";
import type { ClassLog, Profile } from "../../data/types";
import { CLASS_MIN_MINUTES, WALK_COUNTS_MINUTES, WALK_LEVELS, WALKS_PER_LEVEL } from "../../domain/constants";
import { phaseAt, phasesOf, timedMinutes, timerIsCurrent, walkLevel } from "../../domain/walk/walk";
import { localDate } from "../../domain/week/week";
import { ExercisePhoto } from "../session/Media";
import * as copy from "./copy";
import { readTimer, type Timer } from "./timer";
import { Choice, WalkSheet } from "./WalkSheet";

/** The timer that is still running, if there is one. One from before yesterday was forgotten and is left out. */
export function currentTimer(profileId: string): Timer | null {
  const t = readTimer(profileId);
  return t && timerIsCurrent(t.startedAt, new Date()) ? t : null;
}

/** FB-048, FB-056: Today with Walk, Bike or Elliptical picked. Choose a length and start, or log one already done. */
export function WalkPlan(props: { profile: Profile; move: string; walks: readonly ClassLog[]; onStart: (timer: Timer) => void; onSaved: (message: string) => void }) {
  const [picked, setPicked] = createSignal<number | null>(null);
  const [logging, setLogging] = createSignal(false);
  const level = () => walkLevel(props.walks, new Date());
  const minutes = () => picked() ?? level().minutes;
  const name = () => findMove(props.move)!.name;
  return (
    <>
      <section class="card bg-base-200 gap-4 p-4" aria-label={name()}>
        <div class="flex items-center justify-between">
          <h2 class="text-xl font-bold">{copy.title(level())}</h2>
          <span class="flex gap-1" role="img" aria-label={`${level().good} of ${WALKS_PER_LEVEL} walks before a longer one`}>
            <For each={Array.from({ length: WALKS_PER_LEVEL }, (_, i) => i)}>
              {(i) => <span class={`size-4 rounded-full border-2 border-current ${i < level().good ? "bg-success" : ""}`} />}
            </For>
          </span>
        </div>
        <div class="flex flex-wrap gap-2" role="group" aria-label={copy.howLong}>
          {WALK_LEVELS.map((m) => (
            <Choice group="plan" label={`${m} min`} checked={minutes() === m} onPick={() => setPicked(m)} />
          ))}
        </div>
        <PhaseBar minutes={minutes()} at={null} />
        <p class="text-sm">{copy.brisk}</p>
        <ExercisePhoto exerciseId={findMove(props.move)!.photo} name={name()} slide />
      </section>
      <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => setLogging(true)}>
        {copy.already}
      </button>
      <p class="text-sm">{copy.stop}</p>
      <Show when={logging()}>
        <WalkSheet profile={props.profile} move={props.move} onSaved={props.onSaved} onClose={() => setLogging(false)} />
      </Show>
      <div class="fixed inset-x-0 bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-10 px-4 pb-2">
        <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => props.onStart({ startedAt: new Date().toISOString(), plan: minutes(), move: props.move })}>
          {copy.start}
        </button>
      </div>
    </>
  );
}

const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, "0")}`;

/** The three parts, as wide as they are long. The running one is filled in. */
function PhaseBar(props: { minutes: number; at: number | null }) {
  return (
    <div class="flex w-full gap-1" aria-label="Plan" role="list">
      <For each={phasesOf(props.minutes)}>
        {(p, i) => (
          <div
            role="listitem"
            aria-current={props.at === i() ? "step" : undefined}
            class={`walk-phase min-w-20 whitespace-nowrap rounded-2xl px-1 py-1.5 text-center text-sm ${props.at === null ? (p.kind === "brisk" ? "bg-secondary text-secondary-content" : "bg-base-100") : props.at === i() ? "bg-secondary text-secondary-content" : props.at > i() ? "bg-success text-success-content" : "bg-base-100"}`}
            style={{ "flex-grow": p.minutes, "flex-basis": "0" }}
          >
            {copy.phase[p.kind]} <span class="block font-bold">{p.minutes} min</span>
          </div>
        )}
      </For>
    </div>
  );
}

/** The running walk, in place of everything else on Today until it is saved or left. */
export function WalkTimer(props: { profile: Profile; timer: Timer; onSaved: (message: string) => void; onLeave: () => void }) {
  // Always read from the start time, so a locked screen or a reload doesn't lose any of it.
  const [now, setNow] = createSignal(Date.now());
  const tick = setInterval(() => setNow(Date.now()), 1000);
  onCleanup(() => clearInterval(tick));
  const elapsed = () => Math.max(0, Math.floor((now() - Date.parse(props.timer.startedAt)) / 1000));
  const phase = () => phaseAt(props.timer.plan, elapsed());
  const minutes = () => timedMinutes(props.timer.startedAt, props.timer.plan, new Date(now()));
  const [ending, setEnding] = createSignal<"save" | "early" | null>(null);
  const [leaving, setLeaving] = createSignal(false);

  return (
    <>
      <div class="card bg-base-200 items-center gap-4 p-5 text-center" aria-label="Walk timer">
        <p class="text-2xl font-bold" role="status">
          {phase() ? copy.phase[phase()!.phase.kind] : copy.bonus}
        </p>
        <p class="font-mono text-6xl font-bold tabular-nums" data-testid="walk-clock">
          {clock(phase()?.left ?? elapsed())}
        </p>
        <PhaseBar minutes={props.timer.plan} at={phase()?.index ?? 3} />
        <Show when={minutes() >= WALK_COUNTS_MINUTES}>
          <span class="badge badge-success badge-lg">{copy.counts}</span>
        </Show>
        <Show
          when={ending() === "early"}
          fallback={
            <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setEnding(minutes() < CLASS_MIN_MINUTES ? "early" : "save")}>
              {copy.finish}
            </button>
          }
        >
          <p>{copy.early}</p>
          <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => setEnding(null)}>
            {copy.keepGoing}
          </button>
          <button type="button" class="btn btn-ghost w-full" onClick={() => props.onLeave()}>
            {copy.leave}
          </button>
        </Show>
      </div>
      <p class="text-sm">{copy.stop}</p>
      {/* A forgotten timer must not stand in the way of today's session. */}
      <Show when={ending() !== "early"}>
        <button type="button" class="btn btn-ghost w-full" onClick={() => (leaving() ? props.onLeave() : setLeaving(true))}>
          {leaving() ? copy.leaveConfirm : copy.leave}
        </button>
      </Show>
      <Show when={ending() === "save"}>
        <WalkSheet
          profile={props.profile}
          start={{ move: props.timer.move, minutes: minutes(), day: localDate(props.timer.startedAt) }}
          onSaved={props.onSaved}
          onClose={() => setEnding(null)}
        />
      </Show>
    </>
  );
}
