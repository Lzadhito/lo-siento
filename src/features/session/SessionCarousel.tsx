import { createEffect, createSignal, For, Show } from "solid-js";
import { BackChip } from "./BackChip";
import { buildsMark } from "../skill/copy";
import { FullScreenPhoto } from "./FullScreenPhoto";
import { drawingCredit, mediaCredit, photosFor } from "../../content";
import type { Exercise } from "../../content/schemas";

export type CarouselItem = { exercise: Exercise; retryMachine?: boolean };

/** FB-088: which of these moves build the skill being trained. */
export type QuestMarks = { ids: readonly string[]; what: string };

/**
 * Today carousel: the picked session, one slide per exercise, each with its moving photo (start and end photos
 * cross-fading like a GIF, see ExercisePhoto). daisyUI carousel with scroll snap: swipe with a thumb, or tap a dot.
 * Photos come from free-exercise-db (public domain), the rest are our own drawings. All are precached, so this works offline.
 */
export function SessionCarousel(props: { items: CarouselItem[]; quest?: QuestMarks | null }) {
  const [at, setAt] = createSignal(0);
  const drawn = () => props.items.map((i) => photosFor(i.exercise.id)?.drawn);
  const credits = () => [drawn().includes(false) && mediaCredit, drawn().includes(true) && drawingCredit].filter(Boolean).join(". ");
  let track: HTMLDivElement | undefined;
  const go = (i: number) => track?.scrollTo?.({ left: i * track.clientWidth, behavior: "smooth" });
  // A new pick starts again at its first exercise.
  createEffect(
    () => props.items.map((i) => i.exercise.id).join(),
    () => {
      if (track) track.scrollLeft = 0;
      setAt(0);
    },
  );

  return (
    <div class="flex flex-col gap-2" data-testid="session-carousel">
      <div
        ref={track}
        class="carousel w-full gap-3"
        role="region"
        aria-roledescription="carousel"
        aria-label="Exercises in this session"
        onScroll={() => track && setAt(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)))}
      >
        <For each={props.items}>
          {(item, i) => {
            const p = photosFor(item.exercise.id);
            // The first slide is on screen right away; the rest load as they are swiped in.
            const loading = i() === 0 ? "eager" : "lazy";
            return (
              <div
                class="carousel-item flex w-full flex-col gap-2"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i() + 1} of ${props.items.length}: ${item.exercise.name}`}
              >
                <div class="relative w-full">
                  <div
                    class="relative aspect-[3/2] w-full overflow-hidden rounded-box bg-base-100"
                    role="img"
                    aria-label={p ? `${item.exercise.name}, moving from start to end` : "Photo coming soon"}
                  >
                    <Show when={p} fallback={<span class="flex h-full items-center justify-center text-sm opacity-70">Photo coming soon</span>}>
                      <img src={p!.start} alt="" class="absolute inset-0 h-full w-full object-cover" loading={loading} decoding="async" />
                      <img src={p!.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-cover" loading={loading} decoding="async" />
                    </Show>
                    <span class="badge badge-neutral badge-sm absolute top-2 left-2">
                      {i() + 1} / {props.items.length}
                    </span>
                  </div>
                  <FullScreenPhoto photos={p} name={item.exercise.name} />
                </div>
                <p class="font-semibold">
                  {item.exercise.name}
                  {item.retryMachine ? <span class="badge badge-info badge-soft badge-sm ml-2">Try finding it again</span> : null}
                </p>
                <BackChip exercise={item.exercise} />
                <Show when={props.quest?.ids.includes(item.exercise.id)}>
                  <p class="badge badge-warning badge-soft text-base-content">🚩 {buildsMark(props.quest!.what)}</p>
                </Show>
                <p class="text-sm opacity-70">{item.exercise.why}</p>
              </div>
            );
          }}
        </For>
      </div>
      <Show when={props.items.length > 1}>
        <div class="flex items-center justify-between gap-2">
          <button type="button" class="btn btn-circle btn-ghost btn-sm" aria-label="Previous exercise" disabled={at() === 0} onClick={() => go(at() - 1)}>
            ‹
          </button>
          <div class="flex flex-wrap justify-center gap-1.5">
            <For each={props.items}>
              {(item, i) => (
                <button
                  type="button"
                  class={`size-2.5 rounded-full ${at() === i() ? "bg-primary" : "bg-base-content/25"}`}
                  aria-label={`Show ${item.exercise.name}`}
                  aria-current={at() === i() ? "true" : undefined}
                  onClick={() => go(i())}
                />
              )}
            </For>
          </div>
          <button
            type="button"
            class="btn btn-circle btn-ghost btn-sm"
            aria-label="Next exercise"
            disabled={at() >= props.items.length - 1}
            onClick={() => go(at() + 1)}
          >
            ›
          </button>
        </div>
      </Show>
      <p class="text-xs opacity-60">{credits()}</p>
    </div>
  );
}
