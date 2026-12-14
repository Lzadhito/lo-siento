import { useNavigate } from "@solidjs/router";
import { ProfileForm } from "./ProfileForm";

export function SetupScreen() {
  const navigate = useNavigate();

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Who is using this phone?</h1>
      <p>Quick setup. Everything stays on this phone.</p>
      <ProfileForm submitLabel="Save and start" onSaved={() => navigate("/", { replace: true })} />
    </section>
  );
}
