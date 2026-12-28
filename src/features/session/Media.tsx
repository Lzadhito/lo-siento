import { createMemo, Show } from "solid-js";
import { drawingCredit, mediaCredit, photosFor } from "../../content";
import { FullScreenPhoto } from "./FullScreenPhoto";

const soon = "Photo coming soon";

/**
 * F02, FB-014: the moving photo. The start and end photos cross-fade in a loop, like a GIF, without
 * shipping a heavy GIF. Our only licence-safe photo source (free-exercise-db) has just these two photos per
 * exercise (and we draw two where it has none), so they aren't shown again as separate slides. With reduced motion on, only the start photo shows.
 */
export function ExercisePhoto(props: { exerciseId: string; name: string; /** In a carousel: off-screen photos load late, and a missing one keeps the photo's height. */ slide?: boolean }) {
  // By id, so a rebuilt plan (a set logged, a sync) doesn't remount the photo and close its full screen view.
  const id = createMemo(() => props.exerciseId);
  const photos = () => photosFor(id());
  return (
    <Show
      when={photos()}
      keyed
      fallback={
        <div class={`flex items-center justify-center rounded-box bg-base-200 text-sm opacity-70 ${props.slide ? "aspect-[3/2] w-full" : "h-24"}`} role="img" aria-label={soon}>
          {soon}
        </div>
      }
    >
      {(p) => (
        <figure class="flex flex-col gap-1">
          <div class="relative w-full">
            <div class="relative aspect-[3/2] w-full overflow-hidden rounded-box bg-base-200" role="img" aria-label={`${props.name}, moving from start to end`}>
              <img src={p.start} alt="" class="absolute inset-0 h-full w-full object-cover" loading={props.slide ? "lazy" : "eager"} decoding="async" />
              <img src={p.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-cover" loading={props.slide ? "lazy" : "eager"} decoding="async" />
            </div>
            <FullScreenPhoto photos={p} name={props.name} />
          </div>
          <figcaption class="text-xs opacity-60">{p.drawn ? drawingCredit : mediaCredit}</figcaption>
        </figure>
      )}
    </Show>
  );
}
