import { Show } from "solid-js";
import type { UpdatePrompt } from "./updates";

/** Shown when a new version is ready. Nothing reloads until the user taps Reload. */
export function UpdateToast(props: { prompt: UpdatePrompt }) {
  return (
    <Show when={props.prompt.ready()}>
      <div class="toast toast-top toast-center z-50 w-full max-w-md px-4">
        <div role="status" class="alert alert-info">
          <span>New version ready.</span>
          <div class="flex gap-2">
            <button class="btn btn-ghost" onClick={() => props.prompt.dismiss()}>
              Later
            </button>
            <button class="btn btn-primary" onClick={() => void props.prompt.reload()}>
              Reload
            </button>
          </div>
        </div>
      </div>
    </Show>
  );
}
