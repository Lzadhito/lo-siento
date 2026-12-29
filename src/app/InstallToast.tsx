import { Match, Switch } from "solid-js";
import type { InstallPrompt } from "./install";

/** Asks once to add the app to the home screen. Styled by the active theme (alert + btn classes). */
export function InstallToast(props: { prompt: InstallPrompt }) {
  return (
    <Switch>
      <Match when={props.prompt.mode() === "native"}>
        <div class="toast toast-bottom toast-center z-50 w-full max-w-md px-4 pb-20">
          <div role="status" class="alert alert-info">
            <span>Add Side Quest to your home screen.</span>
            <div class="flex gap-2">
              <button
                class="btn btn-ghost"
                onClick={() => props.prompt.dismiss()}
              >
                Not now
              </button>
              <button
                class="btn btn-primary"
                onClick={() => void props.prompt.install()}
              >
                Install
              </button>
            </div>
          </div>
        </div>
      </Match>
      <Match when={props.prompt.mode() === "ios"}>
        <div class="toast toast-bottom toast-center z-50 w-full max-w-md px-4 pb-20">
          <div role="status" class="alert alert-info">
            <span>
              Tap <strong>Share</strong> ⬆️ then{" "}
              <strong>Add to Home Screen</strong>.
            </span>
            <button
              class="btn btn-primary"
              onClick={() => props.prompt.dismiss()}
            >
              Got it
            </button>
          </div>
        </div>
      </Match>
    </Switch>
  );
}
