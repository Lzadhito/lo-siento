import { createSignal, Show } from "solid-js";
import { supabase } from "../../data/supabase";
import { signIn, syncState } from "../../data/syncRunner";
import { dismissSaveProgress, saveProgressDismissed } from "./storage";

export const saveProgress = {
  title: "Save your progress",
  body: "Sign in with Google to keep your sessions safe if you change or lose your phone. Everything keeps working without it.",
};

/** Guests only: shown on the session recap until signed in or closed once. Never blocks anything. */
export function SaveProgressCard() {
  const [closed, setClosed] = createSignal(saveProgressDismissed());
  const show = () => !!supabase && !syncState().signedIn && !closed();
  return (
    <Show when={show()}>
      <div class="card bg-base-200 gap-2 p-4" aria-label={saveProgress.title}>
        <p class="font-semibold">{saveProgress.title}</p>
        <p class="text-sm opacity-70">{saveProgress.body}</p>
        <button type="button" class="btn btn-primary w-full" onClick={() => void signIn()}>
          Sign in with Google
        </button>
        <button
          type="button"
          class="btn btn-ghost btn-sm self-start px-0"
          onClick={() => {
            dismissSaveProgress();
            setClosed(true);
          }}
        >
          Not now
        </button>
      </div>
    </Show>
  );
}
