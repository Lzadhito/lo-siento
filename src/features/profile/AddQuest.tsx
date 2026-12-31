import { createSignal, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import type { Profile } from "../../data/types";
import { SideQuestPicker } from "./SideQuestPicker";
import { BackClose } from "../../app/backClose";

/** FB-082: grow from Home. Someone who started with only walking adds the gym or a sport here, without hunting in Profile. */
export function AddQuest(props: { profile: Profile; onAdd: (id: string) => void }) {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <button type="button" class="btn btn-ghost btn-sm w-full" onClick={() => setOpen(true)}>
        + Add gym or sport
      </button>
      <Show when={open()}>
        <Sheet profile={props.profile} onAdd={props.onAdd} onClose={() => setOpen(false)} />
      </Show>
    </>
  );
}

function Sheet(props: { profile: Profile; onAdd: (id: string) => void; onClose: () => void }) {
  let done: HTMLButtonElement | undefined;
  onSettled(() => done?.focus({ preventScroll: true }));
  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="Add a side quest" onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-3 px-4 pb-6">
          <SideQuestPicker profile={props.profile} onAdd={props.onAdd} />
          <button ref={done} type="button" class="btn btn-primary btn-lg w-full" onClick={() => props.onClose()}>
            Done
          </button>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}
