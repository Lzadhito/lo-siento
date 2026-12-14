import { createSignal, Show } from "solid-js";
import { ProfileForm } from "./ProfileForm";
import { useProfile } from "./profileStore";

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
        {(p) => <ProfileForm who={p().who} initial={p()} submitLabel="Save" onSaved={() => setSaved(true)} />}
      </Show>
    </section>
  );
}
