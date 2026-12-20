import { createSignal, Show } from "solid-js";
import { supabase } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import { clearPendingReminder, readPendingReminder } from "../onboarding/storage";
import { DEFAULT_PREFS, enablePush, formatHour, pushSupported, readPrefs, savePrefs, vapidPublicKey } from "./push";
import * as copy from "./copy";

/**
 * A guest asked for reminders in onboarding. Right after the first sign-in, Home offers to turn them on.
 * The tap is the permission prompt's user gesture (iPhone needs one). Nothing is sent before this.
 */
export function PendingReminderCard() {
  const [hour, setHour] = createSignal(readPendingReminder());
  const [note, setNote] = createSignal<string | null>(null);
  const [busy, setBusy] = createSignal(false);
  const ready = () => hour() !== null && !!supabase && syncState().signedIn && !!syncState().userId;

  const close = () => {
    clearPendingReminder();
    setHour(null);
  };

  async function turnOn() {
    const client = supabase!;
    const userId = syncState().userId!;
    setBusy(true);
    try {
      const r = await enablePush(client, userId, vapidPublicKey!);
      if (r === "error") return setNote(copy.offline);
      if (r === "denied") {
        clearPendingReminder();
        return setNote(copy.denied);
      }
      const prefs = (await readPrefs(client, userId)) ?? DEFAULT_PREFS;
      if (!(await savePrefs(client, userId, { ...prefs, remind_workout: true, remind_hour: hour()! }))) return setNote(copy.offline);
      close();
    } finally {
      setBusy(false);
    }
  }

  return (
    <Show when={ready()}>
      <div class="card bg-base-200 gap-2 p-4" aria-label="Reminders">
        <p class="font-semibold">{copy.pendingTitle(formatHour(hour()!))}</p>
        <Show when={pushSupported() && vapidPublicKey} fallback={<p class="text-sm">{pushSupported() ? copy.notConfigured : copy.unsupported}</p>}>
          <button type="button" class="btn btn-primary w-full" disabled={busy()} onClick={() => void turnOn()}>
            Turn on reminders
          </button>
        </Show>
        <Show when={note()}>
          <p class="text-sm" role="status">
            {note()}
          </p>
        </Show>
        <button type="button" class="btn btn-ghost btn-sm self-start px-0" onClick={close}>
          Not now
        </button>
      </div>
    </Show>
  );
}
