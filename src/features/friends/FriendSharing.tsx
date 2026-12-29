import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { update } from "../../data/repo";
import * as copy from "./copy";

/**
 * Everything friends can see, in one place (FB-057). The database enforces each choice. Sessions start on for new
 * profiles (saveProfile), and so does progress (FB-083); both only reach people you accepted. Body weight starts off (FB-053).
 */
export function FriendSharing(props: { profile: Profile }) {
  const on = () => props.profile.share_progress ?? false;
  const sessions = () => props.profile.share_with_friends ?? false;
  const toggle = (label: string, checked: boolean, save: (on: boolean) => void) => (
    <label class="label flex min-h-11 w-full cursor-pointer justify-between gap-3 whitespace-normal">
      <span class="font-medium text-base-content">{label}</span>
      <input type="checkbox" class="toggle shrink-0" checked={checked} onChange={(e) => save(e.currentTarget.checked)} />
    </label>
  );
  return (
    <div class="card bg-base-200 gap-1 p-4" aria-label={copy.progressTitle}>
      <h2 class="font-bold">{copy.progressTitle}</h2>
      <p class="text-sm">{copy.findable}</p>
      {toggle(copy.shareLabel, sessions(), (share_with_friends) =>
        // The first yes covers walks, sports and classes. An earlier "no" to those stays.
        void update("profiles", props.profile.id, { share_with_friends, ...(share_with_friends && props.profile.share_classes_with_friends == null ? { share_classes_with_friends: true } : {}) }),
      )}
      <p class="text-sm">{copy.shareHelp}</p>
      <Show when={sessions()}>
        <div>{toggle(copy.shareQuietLabel, props.profile.share_quiet ?? true, (share_quiet) => void update("profiles", props.profile.id, { share_quiet }))}</div>
        {toggle(copy.shareClassesLabel, props.profile.share_classes_with_friends ?? false, (share_classes_with_friends) => void update("profiles", props.profile.id, { share_classes_with_friends }))}
      </Show>
      {toggle(copy.shareProgressLabel, on(), (share_progress) =>
        // Off takes body weight with it, so turning progress on again never brings it back by surprise.
        void update("profiles", props.profile.id, share_progress ? { share_progress } : { share_progress, share_body_weight: false }),
      )}
      <p class="text-sm">{copy.shareProgressHelp}</p>
      <Show when={on()}>
        <div>
          {toggle(copy.shareBodyLabel, props.profile.share_body_weight ?? false, (share_body_weight) => void update("profiles", props.profile.id, { share_body_weight }))}
        </div>
      </Show>
      <p class="mt-1 text-xs opacity-70">
        {copy.ownerLimit}
      </p>
    </div>
  );
}
