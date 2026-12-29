import { createSignal, Show } from "solid-js";
import { useLiveQuery } from "../../data/useLiveQuery";
import { syncState } from "../../data/syncRunner";
import { ISTIQAMAH_CARD_WORKOUTS } from "../../domain/constants";
import { ISTIQAMAH_URL, istiqamah } from "../istiqamah/links";
import { countedWorkouts, readTraining } from "./history";

/** Kept on this phone only: "Not now" or opening Istiqamah hides the card for good. */
const DONE_KEY = "lo-siento:istiqamah-card-done";

// The finish moment lies over the done screen and both show the card, so closing one closes both.
const [closes, setCloses] = createSignal(0);

/**
 * FB-079: under the finish moment and on the done screen, from the third workout. Signed-in only, because Istiqamah can only tick
 * workouts that are synced. Guests see "Save your progress" in this spot instead.
 */
export function IstiqamahCard(props: { profileId: string }) {
  const closed = () => closes() >= 0 && globalThis.localStorage?.getItem(DONE_KEY) === "1";
  const workouts = useLiveQuery(async () => countedWorkouts(await readTraining(props.profileId)).length, 0);
  const close = () => {
    globalThis.localStorage?.setItem(DONE_KEY, "1");
    setCloses((n) => n + 1);
  };
  return (
    <Show when={!closed() && syncState().signedIn && workouts() >= ISTIQAMAH_CARD_WORKOUTS}>
      <div class="card bg-base-200 gap-3 p-4" aria-label="Istiqamah">
        <div class="flex items-center gap-3">
          <img src="/istiqamah.svg" alt="" class="size-12 shrink-0 rounded-xl" />
          <p class="text-lg font-bold leading-tight">{istiqamah.cardTitle}</p>
        </div>
        <p class="text-sm opacity-70">{istiqamah.cardBody}</p>
        {/* Closing waits a tick, so the link is still on the page when the browser follows it. */}
        <a href={ISTIQAMAH_URL} target="_blank" rel="noreferrer" class="btn btn-primary w-full" onClick={() => setTimeout(close)}>
          {istiqamah.open}
        </a>
        <button type="button" class="btn btn-ghost btn-sm self-start px-0" onClick={close}>
          Not now
        </button>
      </div>
    </Show>
  );
}
