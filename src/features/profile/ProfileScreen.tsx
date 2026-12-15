import { createSignal, Show } from "solid-js";
import { ProfileForm } from "./ProfileForm";
import { SettingsSection } from "./SettingsSection";
import { PermanentSwaps } from "../session/PermanentSwaps";
import { useProfile } from "./profileStore";

/** Profile and settings in one page, opened from the avatar at the top right. */
export function ProfileScreen() {
  const { profile } = useProfile();
  const [saved, setSaved] = createSignal(false);

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Profile</h1>
      <Show when={saved()}>
        <div role="status" class="alert alert-success">
          Saved.
        </div>
      </Show>
      <Show when={profile()}>
        {(p) => (
          <>
            <ProfileForm initial={p()} submitLabel="Save" onSaved={() => setSaved(true)} />
            <PermanentSwaps profile={p()} />
            <div class="divider my-0" />
            <SettingsSection profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}
