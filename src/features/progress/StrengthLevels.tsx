import { createMemo, createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { roadOf, type LevelSet, type Stop } from "../../domain/progression/strengthLevel";
import type { Training } from "../session/history";
import * as copy from "./copy";
import { groupStrengths, strengthToday, type GroupStrength, type MoveStrength } from "./strength";
import { BackClose } from "../../app/backClose";

const setText = (s: LevelSet) => copy.set(s.kg, s.reps);
const nowText = (g: GroupStrength) => copy.strength(g.name, setText(g.best.now.set));
const nextOf = (m: MoveStrength) => roadOf(m.now, m.base, m.kind).find((s) => s.state === "next");

function LevelBar(props: { move: MoveStrength }) {
  return <progress class="progress progress-primary block w-full" value={Math.round(props.move.now.toNext * 100)} max={100} aria-label={copy.strengthBar} />;
}

/** FB-075: on Profile, every muscle group with the set that shows its strength and the next weight to reach. */
export function StrengthCard(props: { training: Training }) {
  const groups = createMemo(() => groupStrengths(props.training));
  const [open, setOpen] = createSignal<MoveStrength | null>(null);
  return (
    <div class="card bg-base-200 p-4" aria-label={copy.strengthTitle}>
      <h2 class="font-bold">{copy.strengthTitle}</h2>
      <Show when={groups().length > 0} fallback={<p class="text-sm opacity-70">{copy.strengthEmpty}</p>}>
        <ul class="mt-1 flex flex-col divide-y divide-base-300">
          <For each={groups()}>
            {(g) => (
              <li>
                <button type="button" class="flex w-full items-center gap-3 py-2.5 text-left" aria-label={copy.strengthOpen(g.name, setText(g.best.now.set))} onClick={() => setOpen(g.best)}>
                  <span class="min-w-0 flex-1">
                    <span class="flex items-baseline justify-between gap-2">
                      <strong>{g.name}</strong>
                      <strong class="text-lg">{setText(g.best.now.set)}</strong>
                    </span>
                    <span class="block truncate text-xs opacity-70">{g.best.exercise.name}</span>
                    <LevelBar move={g.best} />
                    <Show when={nextOf(g.best)}>{(n) => <span class="text-xs opacity-70">{copy.strengthNext(setText(n()))}</span>}</Show>
                  </span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </Show>
      <Show when={open()}>{(m) => <RoadSheet move={m()} onClose={() => setOpen(null)} />}</Show>
    </div>
  );
}

/** FB-083: the same lifts on a friend's profile. Nothing to tap, and no next weight: that is theirs to go for. */
export function FriendLevels(props: { groups: GroupStrength[] }) {
  return (
    <Show when={props.groups.length > 0}>
      <div class="card bg-base-200 p-4" aria-label={copy.strengthTitle}>
        <h2 class="font-bold">{copy.strengthTitle}</h2>
        <ul class="mt-1 flex flex-col divide-y divide-base-300">
          <For each={props.groups}>
            {(g) => (
              <li class="py-2.5">
                <span class="flex items-baseline justify-between gap-2">
                  <strong>{g.name}</strong>
                  <strong class="text-lg">{setText(g.best.now.set)}</strong>
                </span>
                <span class="block truncate text-xs opacity-70">{g.best.exercise.name}</span>
                <LevelBar move={g.best} />
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}

/**
 * FB-075: in the workout, above the sets: the strength of the muscle this exercise trains. The next weight shows only on
 * the move that holds it, and not on days when weights don't go up; other moves name the one that holds it.
 */
export function LevelRow(props: { training: Training; exerciseId: string; sessionId: string; held: boolean }) {
  const today = createMemo(() => strengthToday(props.training, props.exerciseId, props.sessionId));
  const [open, setOpen] = createSignal(false);
  const under = (group: GroupStrength, mine: boolean) => {
    if (!mine) return group.best.exercise.name;
    const next = props.held ? undefined : nextOf(group.best);
    return next && copy.strengthNext(setText(next));
  };
  return (
    <Show when={today()}>
      {(s) => (
        <>
          <button
            type="button"
            class="btn h-auto w-full justify-start gap-3 bg-base-200 py-2 text-left font-normal"
            aria-label={copy.strengthOpen(s().group.name, setText(s().group.best.now.set))}
            onClick={() => setOpen(true)}
          >
            <span class="min-w-0 flex-1">
              <span class="mb-1 flex items-center gap-2">
                {nowText(s().group)}
                <Show when={s().isNew}>
                  <span class="badge badge-success badge-sm">{copy.strengthNew}</span>
                </Show>
              </span>
              <LevelBar move={s().group.best} />
              <Show when={under(s().group, s().mine)}>{(text) => <span class="block truncate font-sans text-xs font-semibold opacity-70">{text()}</span>}</Show>
            </span>
            <span aria-hidden="true">›</span>
          </button>
          <Show when={open()}>
            <RoadSheet move={s().group.best} onClose={() => setOpen(false)} />
          </Show>
        </>
      )}
    </Show>
  );
}

/** FB-075: on the finish screen, the groups that went up in this workout. */
export function NewLevels(props: { groups: GroupStrength[] }) {
  const [open, setOpen] = createSignal<MoveStrength | null>(null);
  return (
    <Show when={props.groups.length > 0}>
      <div class="card bg-base-200 p-4" aria-label={copy.strengthUp}>
        <ul class="flex flex-col divide-y divide-base-300">
          <For each={props.groups}>
            {(g) => (
              <li>
                <button type="button" class="flex w-full items-center gap-3 py-2 text-left" onClick={() => setOpen(g.best)}>
                  <span class="min-w-0 flex-1">
                    <strong class="block text-lg leading-tight">{nowText(g)}</strong>
                    <span class="text-sm opacity-70">{g.best.exercise.name}</span>
                  </span>
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
      <Show when={open()}>{(m) => <RoadSheet move={m()} onClose={() => setOpen(null)} />}</Show>
    </Show>
  );
}

const STEP = 88;
const TOP = 44;
const WIDTH = 300;
/** Stops swing left and right, a little uneven, like a road. */
const X = [56, 214, 72, 232, 84, 226];

/**
 * The road of one move. Not a native modal: the rest and the exercise countdown sit above it (.road-sheet in
 * styles.css), so they stay in view and can be tapped. In a Portal, because a card traps fixed children.
 */
function RoadSheet(props: { move: MoveStrength; onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  const stops = () => roadOf(props.move.now, props.move.base, props.move.kind);
  onSettled(() => {
    const before = document.activeElement as HTMLElement | null;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && props.onClose();
    window.addEventListener("keydown", onKey);
    close?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      before?.focus?.({ preventScroll: true });
    };
  });
  return (
    <Portal>
      <div class="road-sheet modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label={copy.road(props.move.exercise.name)} onClick={(e) => e.target === e.currentTarget && props.onClose()}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box px-4 pt-4 pb-[calc(11rem+env(safe-area-inset-bottom))]">
          <div class="flex items-center justify-between gap-2">
            <h3 class="text-xl font-bold">{props.move.exercise.name}</h3>
            <button ref={close} type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <Road stops={stops()} />
        </div>
      </div>
    </Portal>
  );
}

/** Also on the landing page. */
export function Road(props: { stops: Stop[] }) {
  const height = () => TOP + props.stops.length * STEP;
  const at = (i: number) => ({ x: X[i % X.length]!, y: height() - STEP / 2 - i * STEP });
  const line = (points: { x: number; y: number }[]) =>
    points.reduce((d, p, i) => {
      const q = points[i - 1];
      if (!q) return `M${p.x} ${p.y}`;
      const m = (q.y + p.y) / 2;
      return `${d} C${q.x} ${m} ${p.x} ${m} ${p.x} ${p.y}`;
    }, "");
  const points = () => props.stops.map((_, i) => at(i));
  /** It runs on past the last stop: there is no end. */
  const whole = () => line([...points(), { x: WIDTH / 2, y: -20 }]);
  const passed = () => line(points().slice(0, props.stops.findIndex((s) => s.state === "here") + 1));
  const label = (s: Stop) => (s.state === "here" ? copy.roadHere : s.state === "next" ? copy.roadNext : s.state === "done" ? copy.roadDone : null);
  return (
    <div class="relative mx-auto mt-2" style={{ width: `${WIDTH}px`, height: `${height()}px` }}>
      <svg viewBox={`0 0 ${WIDTH} ${height()}`} class="level-road absolute inset-0 h-full w-full overflow-hidden" fill="none" stroke-linecap="round" aria-hidden="true">
        <path d={whole()} class="level-road-line" stroke-width="24" />
        <path d={whole()} class="level-road-way" stroke-width="18" />
        <path d={passed()} class="level-road-passed" stroke-width="18" />
        <path d={whole()} stroke="white" stroke-width="2.5" stroke-dasharray="7 9" />
      </svg>
      <ol>
        <For each={props.stops}>
          {(s, i) => {
            const p = () => at(i());
            const right = () => p().x > WIDTH / 2;
            return (
              <li
                class={`absolute flex -translate-y-1/2 items-center gap-3 ${right() ? "flex-row-reverse text-right" : ""}`}
                style={{ top: `${p().y}px`, ...(right() ? { right: `${WIDTH - p().x - 25}px` } : { left: `${p().x - 25}px` }) }}
                aria-current={s.state === "here" ? "step" : undefined}
              >
                <span class={`level-stop level-stop-${s.state} flex-col leading-none`}>
                  <span class={String(s.kg).length > 3 ? "text-sm" : ""}>{s.kg}</span>
                  <span class="text-[0.65rem]">kg</span>
                </span>
                <span>
                  <Show when={label(s)} fallback={<strong>{copy.roadReps(s.reps)}</strong>}>
                    <strong class="block leading-tight">{label(s)}</strong>
                    <span class="text-sm opacity-70">{copy.roadReps(s.reps)}</span>
                  </Show>
                </span>
              </li>
            );
          }}
        </For>
      </ol>
    </div>
  );
}
