import { Show } from "solid-js";
import type { Profile } from "../../data/types";
import { update } from "../../data/repo";
import * as copy from "./copy";

/** F42: what friends can see. Off by default; the database enforces it. Classes and walks have their own switch (FB-049). */
export function ShareToggle(props: { profile: Profile }) {
  return (
    <div class="rounded-box border border-base-300 p-3">
      <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal">
        <span class="font-medium text-base-content">{copy.shareLabel}</span>
        <input
          type="checkbox"
          class="toggle shrink-0"
          checked={props.profile.share_with_friends ?? false}
          onChange={(e) => {
            const on = e.currentTarget.checked;
            // The text below names classes and walks, so turning this on for the first time covers them. An earlier "no" stays.
            const classes = on && !props.profile.share_with_friends && props.profile.share_classes_with_friends == null;
            void update("profiles", props.profile.id, { share_with_friends: on, ...(classes ? { share_classes_with_friends: true } : {}) });
          }}
        />
      </label>
      <p class="text-sm">{copy.shareHelp}</p>
      <Show when={props.profile.share_with_friends}>
        <label class="label mt-2 flex w-full cursor-pointer justify-between gap-3 whitespace-normal">
          <span class="font-medium text-base-content">{copy.shareClassesLabel}</span>
          <input
            type="checkbox"
            class="toggle shrink-0"
            checked={props.profile.share_classes_with_friends ?? false}
            onChange={(e) => void update("profiles", props.profile.id, { share_classes_with_friends: e.currentTarget.checked })}
          />
        </label>
      </Show>
      <p class="mt-1 text-xs opacity-70">{copy.ownerLimit}</p>
    </div>
  );
}
