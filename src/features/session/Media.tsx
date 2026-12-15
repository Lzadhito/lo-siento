import { For, Show } from "solid-js";
import { mediaCredit, photosFor } from "../../content";

const soon = "Photo coming soon";

/**
 * F02: the moving picture at the top of an exercise. The start and end photos cross-fade in a
 * loop, like a GIF, without shipping a heavy GIF. With reduced motion on, only the start photo shows.
 */
export function ExerciseLoop(props: { exerciseId: string; name: string }) {
  const photos = () => photosFor(props.exerciseId);
  return (
    <Show
      when={photos()}
      keyed
      fallback={
        <div class="flex h-24 items-center justify-center rounded-box bg-base-200 text-sm opacity-70" role="img" aria-label={soon}>
          {soon}
        </div>
      }
    >
      {(p) => (
        <div class="relative aspect-[3/2] w-full overflow-hidden rounded-box bg-base-200" role="img" aria-label={`${props.name}, moving from start to end`}>
          <img src={p.start} alt="" class="absolute inset-0 h-full w-full object-cover" decoding="async" />
          <img src={p.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-cover" decoding="async" />
        </div>
      )}
    </Show>
  );
}

/** F03: start and end photos, swipeable. */
export function Gallery(props: { exerciseId: string; name: string }) {
  const photos = () => photosFor(props.exerciseId);
  const slots = () => {
    const p = photos();
    return [
      { label: "Start position", src: p?.start },
      { label: "End position", src: p?.end },
    ];
  };
  return (
    <div class="flex flex-col gap-1">
    <div class="carousel carousel-center w-full gap-2" role="region" aria-label={`${props.name} gallery`}>
      <For each={slots()}>
        {(s) => (
          <Show
            when={s.src}
            fallback={
              <div class="carousel-item flex h-40 w-4/5 items-center justify-center rounded-box bg-base-200 text-sm opacity-70" role="img" aria-label={s.label}>
                {s.label}: {soon.toLowerCase()}
              </div>
            }
          >
            <figure class="carousel-item relative w-4/5">
              <img src={s.src} alt={s.label} class="aspect-[3/2] w-full rounded-box object-cover" loading="lazy" decoding="async" />
              <figcaption class="badge badge-neutral badge-sm absolute bottom-2 left-2">{s.label}</figcaption>
            </figure>
          </Show>
        )}
      </For>
    </div>
    <Show when={photos()}>
      <p class="text-xs opacity-60">{mediaCredit}</p>
    </Show>
    </div>
  );
}

/** Small start photo next to a swap option, so the person can spot it in the gym. */
export function Thumb(props: { exerciseId: string }) {
  const photos = () => photosFor(props.exerciseId);
  return (
    <Show when={photos()} keyed fallback={<span class="h-12 w-16 shrink-0 rounded-field bg-base-200" aria-hidden="true" />}>
      {(p) => <img src={p.start} alt="" class="h-12 w-16 shrink-0 rounded-field object-cover" loading="lazy" decoding="async" />}
    </Show>
  );
}
