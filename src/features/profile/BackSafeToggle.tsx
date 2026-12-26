import { useLiveQuery } from "../../data/useLiveQuery";
import type { Profile } from "../../data/types";
import { saveBackSafe } from "../session/actions";
import { backSafeNow, readTraining } from "../session/history";

/**
 * FB-019: back-safe moves, a personal choice. It starts from "Back problems" in the first screening and hides the
 * heavy free-bar lifts and the two hardest core moves (docs/RULES.md "Barbell"). Everyone else gets the full list.
 */
export function BackSafeToggle(props: { profile: Profile }) {
  const on = useLiveQuery<boolean>(async () => backSafeNow(await readTraining(props.profile.id)), false);
  return (
    <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal rounded-box border border-base-300 p-3">
      <span>
        <span class="block font-medium text-base-content">Back-safe moves</span>
        <span class="block text-sm">Hides heavy barbell lifts and the hardest core moves. Only for you.</span>
      </span>
      <input
        type="checkbox"
        role="switch"
        class="toggle shrink-0"
        aria-label="Back-safe moves"
        checked={on()}
        onChange={(e) => void saveBackSafe(props.profile, e.currentTarget.checked)}
      />
    </label>
  );
}
