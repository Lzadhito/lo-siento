import { createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { Avatar } from "../../app/Avatar";
import { AVATARS, avatarSrc } from "../../content/avatars";
import { update } from "../../data/repo";
import type { Profile } from "../../data/types";
import { useCrown } from "../quest/useCrown";
import { BackClose } from "../../app/backClose";

/** FB-051: the person's avatar with a button to swap it for one of our images. Saved on tap, separate from the form below it. */
export function AvatarPicker(props: { profile: Profile }) {
  const [open, setOpen] = createSignal(false);
  const crown = useCrown(props.profile.id);
  return (
    <div class="flex flex-col items-center gap-3 pt-6">
      <Avatar name={props.profile.display_name} avatar={props.profile.avatar} size="large" crown={crown()} />
      <button type="button" class="btn" onClick={() => setOpen(true)}>
        Change avatar
      </button>
      <Show when={open()}>
        <AvatarSheet
          profile={props.profile}
          onPick={(id) => {
            setOpen(false);
            // Null, not left out, so going back to the letter also reaches the server.
            void update("profiles", props.profile.id, { avatar: id });
          }}
          onClose={() => setOpen(false)}
        />
      </Show>
    </div>
  );
}

function AvatarSheet(props: { profile: Profile; onPick: (id: string | null) => void; onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  const options = [{ id: null, label: "First letter of your name" }, ...AVATARS];
  const picked = (id: string | null) => (avatarSrc(props.profile.avatar) ? props.profile.avatar === id : id === null);
  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="Pick your avatar" onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
        <BackClose onClose={() => props.onClose()} />
        <div class="modal-box flex flex-col gap-4 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Pick your avatar</h3>
            <button ref={close} type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <div class="grid grid-cols-3 justify-items-center gap-4 pb-2">
            <For each={options}>
              {(o) => (
                <button
                  type="button"
                  class={`rounded-full p-1.5 ${picked(o.id) ? "bg-primary" : ""}`}
                  aria-label={o.label}
                  aria-pressed={picked(o.id) ? "true" : "false"}
                  onClick={() => props.onPick(o.id)}
                >
                  <Avatar name={props.profile.display_name} avatar={o.id} size="large" />
                </button>
              )}
            </For>
          </div>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close avatars" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}
