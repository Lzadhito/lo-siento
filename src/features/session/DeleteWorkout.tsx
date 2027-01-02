import { useNavigate } from "@solidjs/router";
import { createSignal, Show } from "solid-js";
import { BackClose } from "../../app/backClose";
import type { Profile } from "../../data/types";
import { syncNow } from "../../data/syncRunner";
import { removeWorkout } from "./actions";

/** FB-108, FB-109: "Delete workout" with a warning to confirm. Then Home. */
export function DeleteWorkout(props: { profile: Profile; sessionId: string; onDeleting?: () => void }) {
  const navigate = useNavigate();
  const [asking, setAsking] = createSignal(false);
  let busy = false;
  async function remove() {
    if (busy) return;
    busy = true;
    props.onDeleting?.(); // the workout disappears while this runs
    await removeWorkout(props.profile, props.sessionId);
    void syncNow();
    navigate("/", { replace: true });
  }
  return (
    <>
      <button type="button" class="btn btn-ghost w-full text-error" onClick={() => setAsking(true)}>
        Delete workout
      </button>
      <Show when={asking()}>
        <div class="modal modal-open modal-bottom" role="alertdialog" aria-modal="true" aria-label="Delete this workout?">
          <BackClose onClose={() => setAsking(false)} />
          <div class="modal-box flex flex-col gap-3 text-center">
            <h2 class="text-xl font-bold">Delete this workout?</h2>
            <p>Its sets, and any progress it earned, are gone for good.</p>
            <button type="button" class="btn btn-error btn-lg w-full" onClick={() => void remove()}>
              Yes, delete it
            </button>
            <button type="button" class="btn btn-lg w-full" onClick={() => setAsking(false)}>
              Keep it
            </button>
          </div>
        </div>
      </Show>
    </>
  );
}
