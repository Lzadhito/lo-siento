import { createSignal, Show } from "solid-js";
import { supabase } from "../../data/supabase";
import { signIn, signOut, syncNow, syncState } from "../../data/syncRunner";
import * as copy from "./copy";

export function AccountCard() {
  const [warn, setWarn] = createSignal<number | null>(null);
  return (
    <div class="card bg-base-200 p-4" aria-label="Account">
      <h2 class="font-bold">Account and sync</h2>
      <Show when={supabase} fallback={<p class="text-sm">{copy.notConfigured}</p>}>
        <Show
          when={syncState().signedIn}
          fallback={
            <>
              <p class="text-sm">{copy.signedOutHelp}</p>
              <button type="button" class="btn btn-primary mt-2" onClick={() => void signIn()}>
                Sign in with Google
              </button>
            </>
          }
        >
          <p class="text-sm">Signed in as {syncState().email}</p>
          <p class="text-xs opacity-70">
            {syncState().lastSync ? `Last sync ${new Date(syncState().lastSync!).toLocaleTimeString()}` : "Not synced yet"}
            {syncState().left > 0 ? ` · ${syncState().left} waiting` : ""}
          </p>
          <div class="mt-2 flex gap-2">
            <button type="button" class="btn btn-sm" onClick={() => void syncNow()}>
              Sync now
            </button>
            <button
              type="button"
              class="btn btn-sm btn-ghost"
              onClick={async () => {
                const r = await signOut(warn() !== null);
                if (!r.ok) setWarn(r.left);
              }}
            >
              {warn() !== null ? "Sign out anyway" : "Sign out"}
            </button>
          </div>
          <Show when={warn() !== null}>
            <p class="mt-1 text-sm">{copy.unsentWarning(warn()!)}</p>
          </Show>
        </Show>
      </Show>
    </div>
  );
}
