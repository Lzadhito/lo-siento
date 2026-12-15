import { Show } from "solid-js";
import { useProfile } from "../../features/profile/profileStore";
import { setShareButton } from "../../features/progress/actions";
import { AccountCard } from "../../features/partner/AccountCard";
import { ShareToggle } from "../../features/partner/ShareToggle";

export function Settings() {
  const { profile } = useProfile();
  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Settings</h1>
      <AccountCard />
      <a href="/partner" class="btn btn-outline">
        Partner
      </a>
      <Show when={profile()}>
        {(p) => (
          <>
            <ShareToggle profile={p()} />
            <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal rounded-box border border-base-300 p-3">
              <span>
                <span class="block font-medium text-base-content">Share button after a session</span>
                <span class="block text-sm">Off by default. Shares a short text, never weight or food.</span>
              </span>
              <input type="checkbox" class="toggle shrink-0" checked={p().share_button ?? false} onChange={(e) => void setShareButton(p(), e.currentTarget.checked)} />
            </label>
          </>
        )}
      </Show>
    </section>
  );
}
