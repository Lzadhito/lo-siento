import { createEffect, createSignal, onCleanup, Show, untrack } from "solid-js";
import { Portal } from "@solidjs/web";
import { TIMER_SCREEN_ON_S } from "../../domain/constants";
import { endPart, endsOf, partAt, secondsOf, type Part } from "../../domain/session/workTimer";
import { clearAlerts, setAlerts, unlockSound } from "../timer/alerts";
import { SoundToggle } from "../timer/SoundToggle";
import { beat, slideAway, stamp } from "../../app/motion";

/** FB-074: a countdown that is running. One at a time for the whole session page. */
export type Work = {
  /** The exercise it is for. */
  id: string;
  name: string;
  parts: Part[];
  startedAt: number;
  /** Not called when it was cancelled. `endedAt` can be a while ago if the phone slept. */
  onEnd?: (seconds: number, endedAt: number) => void;
};
/** What a Start button asks for. */
export type StartWork = (work: Omit<Work, "startedAt">) => void;

export const clock = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`);

const sideText = (side: Part["side"]) => (side === null ? "" : ` · side ${side} of 2`);

/** Rings at the end of every part: a short beep to go, the full chime to stop. */
export function ringFor(work: Work): void {
  const ends = endsOf(work.parts);
  const moments = work.parts.map((p, i) => ({
    at: work.startedAt + ends[i]! * 1000,
    title: p.kind === "ready" ? "Go!" : i < work.parts.length - 1 ? "Switch sides" : "Time's up",
    body: work.name,
    url: "/session",
    soft: p.kind === "ready",
  }));
  setAlerts("work", moments, ends.at(-1)! <= TIMER_SCREEN_ON_S);
}

/** The button that starts a countdown. */
export function StartTimer(props: { seconds: number; eachSide?: boolean; name: string; running: boolean; disabled?: boolean; onStart: () => void }) {
  return (
    <button
      type="button"
      class="btn btn-secondary h-11 min-h-0 w-full"
      aria-label={`Start timer: ${props.name}, ${clock(props.seconds)}${props.eachSide ? " each side" : ""}`}
      disabled={props.disabled || props.running}
      onClick={() => {
        unlockSound(); // still inside the tap
        props.onStart();
      }}
    >
      <svg viewBox="0 0 24 24" class="size-4" fill="currentColor" aria-hidden="true">
        <path d="M7 4.5v15a1 1 0 0 0 1.5.86l12-7.5a1 1 0 0 0 0-1.72l-12-7.5A1 1 0 0 0 7 4.5Z" />
      </svg>
      {clock(props.seconds)}
      {props.eachSide ? " each side" : ""}
    </button>
  );
}

/**
 * FB-086: the time left as a fill that runs out behind the bar. One CSS animation from start to end, so nothing is redrawn
 * per tick. A new end time starts a new one, already as far along as the clock is.
 */
export function TimerDrain(props: { ends: number; seconds: number }) {
  return (
    <Show when={props.ends} keyed>
      {(ends) => {
        const ms = untrack(() => props.seconds) * 1000;
        return <div class="timer-drain" aria-hidden="true" style={{ "animation-duration": `${ms}ms`, "animation-delay": `${Math.min(0, ends - Date.now() - ms)}ms` }} />;
      }}
    </Show>
  );
}

/** The countdown, in the same place as the rest bar and in a Portal for the same reason (see RestBar). */
export function WorkBar(props: { work: Work; onChange: (work: Work | null) => void }) {
  const [now, setNow] = createSignal(Date.now());
  let over = false;
  const finish = (work: Work, seconds: number, endedAt: number) => {
    if (over) return;
    over = true;
    props.onChange(null);
    work.onEnd?.(seconds, endedAt);
  };
  const tick = setInterval(() => {
    const work = props.work;
    const t = Date.now();
    // The chime for the end is already booked, so it is left alone here.
    if (!partAt(work.parts, t - work.startedAt)) finish(work, secondsOf(work.parts), work.startedAt + endsOf(work.parts).at(-1)! * 1000);
    else setNow(t);
  }, 250);
  onCleanup(() => clearInterval(tick));

  const at = () => partAt(props.work.parts, Math.max(now(), props.work.startedAt) - props.work.startedAt);
  const ready = () => at()?.part.kind === "ready";
  const title = () => (!ready() ? "Go" : at()!.part.side === 2 ? "Switch sides" : "Get ready");
  const skip = () => {
    const work = props.work;
    const t = Date.now();
    const { left, seconds } = endPart(work.parts, t - work.startedAt);
    clearAlerts("work");
    if (left.length === 0) return finish(work, seconds, t);
    const next = { ...work, parts: left, startedAt: t };
    ringFor(next);
    props.onChange(next);
  };

  /** When the running part ends. */
  const partEnds = () => props.work.startedAt + endsOf(props.work.parts)[at()?.index ?? 0]! * 1000;
  let bar: HTMLDivElement | undefined;
  let seconds: HTMLElement | undefined;
  let heading: HTMLParagraphElement | undefined;
  createEffect(
    () => at()?.left ?? 0,
    (left) => {
      if (left > 0 && left <= 3) beat(seconds);
    },
  );
  createEffect(title, () => stamp(heading));
  onCleanup(() => slideAway(bar));

  return (
    <Portal>
      <div
        ref={bar}
        class={`timer-bar fixed inset-x-0 bottom-0 z-40 px-4 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] shadow-lg ${ready() ? "bg-neutral text-neutral-content" : "bg-primary text-primary-content"}`}
        role="timer"
        aria-label="Exercise timer"
        aria-live="off"
      >
        <TimerDrain ends={partEnds()} seconds={at()?.part.seconds ?? 0} />
        <div class="flex items-center gap-3">
          <strong ref={seconds} class="inline-block min-w-16 shrink-0 text-3xl leading-none whitespace-nowrap tabular-nums">{clock(at()?.left ?? 0)}</strong>
          <div class="min-w-0 flex-1 text-sm">
            <p ref={heading} class="truncate font-semibold">
              {title()}
              <Show when={!ready()}>{sideText(at()?.part.side ?? null)}</Show>
            </p>
            <p class="truncate">{props.work.name}</p>
          </div>
          <SoundToggle />
          <button type="button" class="btn btn-circle btn-ghost size-11 min-h-0 shrink-0 text-inherit!" aria-label="Cancel timer" onClick={() => {
            over = true;
            clearAlerts("work");
            props.onChange(null);
          }}>
            ✕
          </button>
          <button type="button" class="btn h-11 shrink-0" onClick={skip}>
            {ready() ? "Go now" : "Done"}
          </button>
        </div>
      </div>
    </Portal>
  );
}
