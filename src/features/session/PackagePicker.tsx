import { createSignal, For, onSettled, Show } from "solid-js";
import { Portal } from "@solidjs/web";
import { findPackage, fullBody, packages, photosFor } from "../../content";
import { update } from "../../data/repo";
import type { Profile } from "../../data/types";

/** FB-063: the plan Today's recommendation follows. A button that opens photo cards; saved on tap. */
export function PackagePicker(props: { profile: Profile; onPicked: () => void }) {
  const [open, setOpen] = createSignal(false);
  return (
    <>
      <button type="button" class="btn shrink-0" onClick={() => setOpen(true)}>
        Packages
      </button>
      <Show when={open()}>
        <PackageSheet
          current={findPackage(props.profile.workout_package)?.id ?? null}
          onPick={(id) => {
            setOpen(false);
            // Null, not left out, so going back to Full body also reaches the server.
            void update("profiles", props.profile.id, { workout_package: id });
            props.onPicked();
          }}
          onClose={() => setOpen(false)}
        />
      </Show>
    </>
  );
}

function PackageSheet(props: { current: string | null; onPick: (id: string | null) => void; onClose: () => void }) {
  let close: HTMLButtonElement | undefined;
  onSettled(() => close?.focus());
  const cards = [{ ...fullBody, count: 0 }, ...packages.map((p) => ({ ...p, count: p.sessions.length }))];
  return (
    <Portal>
      <div class="modal modal-open modal-bottom" role="dialog" aria-modal="true" aria-label="Pick a package" onKeyDown={(e) => e.key === "Escape" && props.onClose()}>
        <div class="modal-box flex flex-col gap-4 px-4 pb-6">
          <div class="flex items-center justify-between">
            <h3 class="text-lg font-bold">Pick a package</h3>
            <button ref={close} type="button" class="btn btn-circle btn-ghost" aria-label="Close" onClick={() => props.onClose()}>
              ✕
            </button>
          </div>
          <For each={cards}>
            {(c) => (
              <button
                type="button"
                class={`card bg-base-200 overflow-hidden text-left ${props.current === c.id ? "outline-primary outline-4" : ""}`}
                aria-label={c.name}
                aria-pressed={props.current === c.id ? "true" : "false"}
                onClick={() => props.onPick(c.id)}
              >
                <img src={photosFor(c.photo)!.start} alt="" class="h-36 w-full object-cover" decoding="async" />
                <span class="flex flex-col gap-1 p-4">
                  <span class="flex items-center justify-between gap-2">
                    <span class="font-bold">{c.name}</span>
                    <span class={`badge ${props.current === c.id ? "badge-primary" : ""}`}>{props.current === c.id ? "Yours" : c.count ? `${c.count} sessions` : "New mix each time"}</span>
                  </span>
                  <span class="text-sm opacity-70">{c.why}</span>
                </span>
              </button>
            )}
          </For>
        </div>
        <button type="button" class="modal-backdrop" aria-label="Close packages" onClick={() => props.onClose()} />
      </div>
    </Portal>
  );
}
