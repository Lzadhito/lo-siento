import { createSignal, Show } from "solid-js";
import { useNavigate } from "@solidjs/router";
import { ProfileForm } from "./ProfileForm";

export function SetupScreen() {
  const navigate = useNavigate();
  const [who, setWho] = createSignal<"dito" | "partner" | null>(null);

  return (
    <section class="flex flex-col gap-4 p-4">
      <h1 class="text-2xl font-bold">Who is using this phone?</h1>
      <Show
        when={who()}
        fallback={
          <div class="flex flex-col gap-3">
            <button class="btn btn-primary btn-xl" onClick={() => setWho("dito")}>
              Dito
            </button>
            <button class="btn btn-secondary btn-xl" onClick={() => setWho("partner")}>
              Dito's wife
            </button>
          </div>
        }
      >
        {(current) => (
          <>
            <p>Quick setup. Everything stays on this phone.</p>
            <ProfileForm who={current()} submitLabel="Save and start" onSaved={() => navigate("/", { replace: true })} />
            <button class="btn btn-ghost" onClick={() => setWho(null)}>
              Not me
            </button>
          </>
        )}
      </Show>
    </section>
  );
}
