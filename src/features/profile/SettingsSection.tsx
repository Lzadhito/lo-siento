import { setShareButton } from "../progress/actions";
import { AccountCard } from "../partner/AccountCard";
import { ShareToggle } from "../partner/ShareToggle";
import type { Profile } from "../../data/types";

/** Account, partner and sharing settings. Lives on the profile page, under the avatar. */
export function SettingsSection(props: { profile: Profile }) {
  return (
    <section class="flex flex-col gap-4" aria-labelledby="settings-heading">
      <h2 id="settings-heading" class="text-xl font-bold">
        Settings
      </h2>
      <AccountCard />
      <a href="/partner" class="btn btn-outline">
        Partner
      </a>
      <ShareToggle profile={props.profile} />
      <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal rounded-box border border-base-300 p-3">
        <span>
          <span class="block font-medium text-base-content">Share button after a session</span>
          <span class="block text-sm">Off by default. Shares a short text, never weight or food.</span>
        </span>
        <input
          type="checkbox"
          class="toggle shrink-0"
          checked={props.profile.share_button ?? false}
          onChange={(e) => void setShareButton(props.profile, e.currentTarget.checked)}
        />
      </label>
    </section>
  );
}

