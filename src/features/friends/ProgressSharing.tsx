import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { update } from "../../data/repo";
import * as copy from "./copy";

/** FB-053: what friends see on your profile. Two choices, both off by default; the database enforces them. */
export function ProgressSharing(props: { profile: Profile }) {
  const on = () => props.profile.share_progress ?? false;
  const toggle = (label: string, checked: boolean, save: (on: boolean) => void) => (
    <label class="label flex min-h-11 w-full cursor-pointer justify-between gap-3 whitespace-normal">
      <span class="font-medium text-base-content">{label}</span>
      <input type="checkbox" class="toggle shrink-0" checked={checked} onChange={(e) => save(e.currentTarget.checked)} />
    </label>
  );
  return (
    <div class="card bg-base-200 gap-1 p-4" aria-label={copy.progressTitle}>
      <h2 class="font-bold">{copy.progressTitle}</h2>
      {toggle(copy.shareProgressLabel, on(), (share_progress) =>
        // Off takes body weight with it, so turning progress on again never brings it back by surprise.
        void update("profiles", props.profile.id, share_progress ? { share_progress } : { share_progress, share_body_weight: false }),
      )}
      <p class="text-sm">{copy.shareProgressHelp}</p>
      <Show when={on()}>
        <div class="mt-2">
          {toggle(copy.shareBodyLabel, props.profile.share_body_weight ?? false, (share_body_weight) => void update("profiles", props.profile.id, { share_body_weight }))}
          <p class="text-sm">{copy.shareBodyHelp}</p>
        </div>
      </Show>
      <p class="mt-1 text-xs opacity-70">
        {copy.shareProgressOff} {copy.ownerLimit}
      </p>
    </div>
  );
}
