import { createEffect, createSignal, onCleanup, onSettled, Show } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { clearSignInStarted, signInStarted, takeSignInProblem, type SignInProblem } from "../../data/authReturn";
import { supabase } from "../../data/supabase";
import { signIn, syncNow, syncState } from "../../data/syncRunner";
import { clearDraft } from "../onboarding/storage";
import { useProfile } from "../profile/profileStore";
import { ChooseData } from "./ChooseData";
import * as copy from "./copy";

/** Google sign-in starts and ends here: it shows any problem, waits for the person's data, then opens the app. */
export function LoginScreen() {
  const navigate = useNavigate();
  const { loading, profile } = useProfile();
  const [problem, setProblem] = createSignal<SignInProblem | null>(takeSignInProblem());
  const [online, setOnline] = createSignal(navigator.onLine);

  // Left for Google, came back without an answer (the back button, or a closed page).
  const checkUnfinished = () => {
    if (syncState().ready && !syncState().signedIn && signInStarted()) {
      clearSignInStarted();
      setProblem("cancelled");
    }
  };
  createEffect(() => syncState().ready, checkUnfinished);

  const back = (e: PageTransitionEvent) => e.persisted && checkUnfinished();
  const signal = () => setOnline(navigator.onLine);
  window.addEventListener("pageshow", back);
  window.addEventListener("online", signal);
  window.addEventListener("offline", signal);
  onCleanup(() => {
    window.removeEventListener("pageshow", back);
    window.removeEventListener("online", signal);
    window.removeEventListener("offline", signal);
  });
  // The answer is read; a reload shouldn't show it again.
  onSettled(() => {
    if (location.search || location.hash.includes("error")) navigate("/login", { replace: true });
  });

  const next = () => (profile() ? "/" : "/setup");
  createEffect(
    () => (syncState().signedIn && syncState().restored && !loading() ? next() : null),
    (to) => {
      if (!to) return;
      // Half-finished setup answers are no longer needed once the real profile is back.
      if (to === "/") clearDraft();
      navigate(to, { replace: true });
    },
  );

  async function start() {
    if (!navigator.onLine) return setProblem("offline");
    setProblem(null);
    await signIn();
  }

  const waitingText = () => (!online() ? copy.restoreOffline : syncState().error ? copy.restoreFailed : copy.restoringBody);
  const stuck = () => !online() || !!syncState().error;

  return (
    <section class="flex min-h-dvh flex-col gap-4 p-4" aria-label={copy.title}>
      <Show
        when={syncState().signedIn}
        fallback={
          <>
            <div class="flex flex-1 flex-col justify-center gap-3">
              <h1 class="text-3xl font-bold">{copy.title}</h1>
              <p class="text-lg">{supabase ? copy.body : copy.notConfigured}</p>
              <Show when={supabase}>
                <p class="opacity-70">{copy.privateNote}</p>
              </Show>
              <Show when={problem()}>
                {(p) => (
                  <div role="alert" class="alert alert-info alert-soft text-base-content">
                    <span>{copy.problems[p()]}</span>
                  </div>
                )}
              </Show>
            </div>
            <div class="flex flex-col gap-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
              <Show when={supabase}>
                <button type="button" class="btn btn-primary btn-lg w-full" disabled={!syncState().ready} onClick={() => void start()}>
                  {copy.google}
                </button>
              </Show>
              <a href={next()} class="btn btn-ghost w-full">
                {copy.guest}
              </a>
            </div>
          </>
        }
      >
        <Show when={!syncState().choice} fallback={<ChooseData choice={syncState().choice!} />}>
        <div class="flex flex-1 flex-col items-center justify-center gap-3 text-center" role="status">
          <Show when={!stuck()}>
            <span class="loading loading-dots loading-lg text-primary" aria-hidden="true" />
          </Show>
          <h1 class="text-2xl font-bold">{copy.restoring}</h1>
          <p class="opacity-70">{waitingText()}</p>
        </div>
        <div class="flex flex-col gap-2 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <Show when={stuck()}>
            <button type="button" class="btn btn-primary btn-lg w-full" onClick={() => void syncNow()}>
              {copy.retry}
            </button>
          </Show>
          <a href={next()} class="btn btn-ghost w-full">
            {copy.skip}
          </a>
        </div>
        </Show>
      </Show>
    </section>
  );
}
