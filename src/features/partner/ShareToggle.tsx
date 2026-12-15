import type { Profile } from "../../data/types";
import { update } from "../../data/repo";
import * as copy from "./copy";

export function ShareToggle(props: { profile: Profile }) {
  return (
    <div class="rounded-box border border-base-300 p-3">
      <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal">
        <span class="font-medium text-base-content">{copy.shareLabel}</span>
        <input
          type="checkbox"
          class="toggle shrink-0"
          checked={props.profile.share_with_partner}
          onChange={(e) => void update("profiles", props.profile.id, { share_with_partner: e.currentTarget.checked })}
        />
      </label>
      <p class="text-sm">{copy.shareHelp}</p>
      <p class="mt-1 text-xs opacity-70">{copy.ownerLimit}</p>
    </div>
  );
}
