import { createSignal, onSettled, Show } from "solid-js";
import type { ExercisePhotos } from "../../content";
import { BackClose } from "../../app/backClose";

/**
 * FB-069: covers a photo with an invisible button that opens it full screen. Put it beside the photo in a `relative` box.
 * Without a photo there is nothing to open, so it renders nothing.
 */
export function FullScreenPhoto(props: { photos: ExercisePhotos | null; name: string }) {
  const [open, setOpen] = createSignal(false);
  return (
    <Show when={props.photos}>
      <button type="button" class="absolute inset-0 h-full w-full cursor-zoom-in rounded-box" aria-label={`${props.name}, full screen`} onClick={() => setOpen(true)} />
      <Show when={open()}>
        <Viewer photos={props.photos!} name={props.name} onClose={() => setOpen(false)} />
      </Show>
    </Show>
  );
}

/**
 * A native modal dialog: it opens above the swap sheets, isn't trapped by a card's transform, and Escape or
 * Android's back closes it instead of leaving the workout. A tap anywhere closes it too.
 */
function Viewer(props: { photos: ExercisePhotos; name: string; onClose: () => void }) {
  let dialog: HTMLDialogElement | undefined;
  onSettled(() => dialog?.showModal());
  return (
    <dialog
      ref={dialog}
      class="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none touch-pinch-zoom overflow-hidden bg-black p-0 text-white"
      aria-label={props.name}
      onClick={() => dialog?.close()}
      onClose={() => props.onClose()}
    >
      <BackClose onClose={() => props.onClose()} />
      <img src={props.photos.start} alt={props.name} class="absolute inset-0 h-full w-full object-contain" />
      <img src={props.photos.end} alt="" class="exercise-loop-end absolute inset-0 h-full w-full object-contain" />
      <button type="button" class="btn btn-circle absolute top-[calc(1rem+env(safe-area-inset-top))] right-[calc(1rem+env(safe-area-inset-right))]" aria-label="Close photo">
        ✕
      </button>
    </dialog>
  );
}
