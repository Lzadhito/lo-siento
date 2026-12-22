import { createSignal, Show } from "solid-js";
import { deleteAccount, syncState } from "../../data/syncRunner";
import * as copy from "./copy";

/** Signed-in only. Two taps, then the server and this phone are wiped. */
export function DeleteAccount() {
  const [open, setOpen] = createSignal(false);
  const [busy, setBusy] = createSignal(false);
  const [failed, setFailed] = createSignal(false);

  async function confirm() {
    setBusy(true);
    setFailed(false);
    const ok = await deleteAccount().catch(() => false);
    // When it worked the app reloads.
    if (!ok) {
      setFailed(true);
      setBusy(false);
    }
  }

  return (
    <Show when={syncState().signedIn}>
      <Show
        when={open()}
        fallback={
          <button type="button" class="btn btn-ghost btn-sm self-start px-0" onClick={() => setOpen(true)}>
            {copy.deleteTitle}
          </button>
        }
      >
        <div class="card bg-base-200 gap-3 p-4" role="group" aria-label={copy.deleteTitle}>
          <h2 class="font-bold">{copy.deleteTitle}</h2>
          <p class="text-sm">{copy.deleteBody}</p>
          <Show when={failed()}>
            <p class="text-sm" role="alert">
              {copy.deleteFailed}
            </p>
          </Show>
          <button type="button" class="btn btn-primary w-full" disabled={busy()} onClick={() => setOpen(false)}>
            {copy.deleteCancel}
          </button>
          <button type="button" class="btn btn-outline w-full" disabled={busy()} onClick={() => void confirm()}>
            {busy() ? copy.deleting : copy.deleteConfirm}
          </button>
        </div>
      </Show>
    </Show>
  );
}
