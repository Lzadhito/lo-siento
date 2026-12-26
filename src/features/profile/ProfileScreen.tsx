import { createSignal, Show } from "solid-js";
import { AvatarPicker } from "./AvatarPicker";
import { ProfileForm } from "./ProfileForm";
import { PermanentSwaps } from "../session/PermanentSwaps";
import { useProfile } from "./profileStore";
import { PageTitle } from "../../app/PageTitle";

/** Profile page, opened from the avatar menu at the top right. */
export function ProfileScreen() {
  const { profile } = useProfile();
  const [saved, setSaved] = createSignal(false);

  return (
    <section class="flex flex-col gap-4 p-4">
      <PageTitle>Profile</PageTitle>
      <Show when={saved()}>
        <div role="status" class="alert alert-success">
          Saved.
        </div>
      </Show>
      <Show when={profile()}>
        {(p) => (
          <>
            <AvatarPicker profile={p()} />
            <ProfileForm initial={p()} submitLabel="Save" onSaved={() => setSaved(true)} />
            <PermanentSwaps profile={p()} />
          </>
        )}
      </Show>
    </section>
  );
}
