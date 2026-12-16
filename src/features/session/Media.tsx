import { createSignal, For, Show } from "solid-js";
import { mediaCredit, photosFor } from "../../content";

const soon = "Photo coming soon";

/**
 * F02/F03, FB-014: one swipeable carousel. First the moving photo, then the start and end photos.
 * Dots below show where you are; tapping a dot goes there.
 */
export function PhotoCarousel(props: { exerciseId: string; name: string; label?: string }) {
  const photos = () => photosFor(props.exerciseId);
  const [at, setAt] = createSignal(0);
  let track: HTMLDivElement | undefined;
  const slides = () => {
    const p = photos();
    if (!p) return [];
    return [
      { label: `${props.name}, moving from start to end`, moving: true, src: p.start, end: p.end },
      { label: "Start position", moving: false, src: p.start, end: p.end },
      { label: "End position", moving: false, src: p.end, end: p.end },
    ];
  };
  const onScroll = () => track && setAt(Math.round(track.scrollLeft / Math.max(1, track.clientWidth)));
  return (
    <Show
      when={photos()}
      fallback={
        <div class="flex h-24 items-center justify-center rounded-box bg-base-200 text-sm opacity-70" role="img" aria-label={soon}>
          {soon}
        </div>
      }
    >
      <div class="flex flex-col gap-1">
        <div ref={track} class="carousel w-full rounded-box bg-base-200" role="region" aria-label={props.label ?? `${props.name} photos`} onScroll={onScroll}>
          <For each={slides()}>
            {(s) => (
              <div class="carousel-item relative aspect-[3/2] w-full" role="img" aria-label={s.label}>
                <img src={s.src} alt="" class="absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
                <Show when={s.moving}>
                  <img src={s.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-cover" loading="lazy" decoding="async" />
                </Show>
                <Show when={!s.moving}>
                  <span class="badge badge-neutral badge-sm absolute bottom-2 left-2">{s.label}</span>
                </Show>
              </div>
            )}
          </For>
        </div>
        <div class="flex items-center justify-between">
          <p class="text-xs opacity-60">{mediaCredit}</p>
          <div class="flex gap-1.5">
            <For each={slides()}>
              {(s, i) => (
                <button
                  type="button"
                  class={`size-2 rounded-full ${at() === i() ? "bg-base-content" : "bg-base-content/25"}`}
                  aria-label={`Show ${s.moving ? "moving photo" : s.label.toLowerCase()}`}
                  onClick={() => track?.scrollTo?.({ left: i() * track.clientWidth, behavior: "smooth" })}
                />
              )}
            </For>
          </div>
        </div>
      </div>
    </Show>
  );
}
