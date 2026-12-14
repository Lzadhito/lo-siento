import { For, Show } from "solid-js";
import { findExercise } from "../../content";
import type { Profile } from "../../data/types";
import { useLiveQuery } from "../../data/useLiveQuery";
import { permanentSwaps, readTraining, type Training } from "./history";
import { undoPermanent } from "./swap";

/** Swaps made for good, each with Undo (RULES.md: a permanent swap can be undone). */
export function PermanentSwaps(props: { profile: Profile }) {
  const training = useLiveQuery<Training | null>(() => readTraining(props.profile.id), null);
  const swaps = () => (training() ? permanentSwaps(training()!) : []);
  return (
    <Show when={swaps().length > 0}>
      <div class="card bg-base-200 p-4">
        <h2 class="font-bold">Swapped for good</h2>
        <ul class="mt-2 flex flex-col gap-2">
          <For each={swaps()}>
            {(s) => (
              <li class="flex items-center justify-between gap-2">
                <span>
                  {findExercise(s.from_exercise)?.name} → {findExercise(s.to_exercise)?.name}
                </span>
                <button type="button" class="btn btn-sm" aria-label={`Undo swap of ${findExercise(s.from_exercise)?.name}`} onClick={() => void undoPermanent(training()!, s)}>
                  Undo
                </button>
              </li>
            )}
          </For>
        </ul>
      </div>
    </Show>
  );
}
