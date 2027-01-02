import { createSignal, For, Show } from "solid-js";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Profile } from "../../data/types";
import { supabase } from "../../data/supabase";
import { syncState } from "../../data/syncRunner";
import { DEFAULT_PREFS, enablePush, formatHour, hasSubscription, pushSupported, readPrefs, REMIND_HOURS, savePrefs, vapidPublicKey, type NotifyPrefs } from "./push";
import * as copy from "./copy";
import { ReminderDays } from "./ReminderDays";

/** FB-007 / FB-008 in Settings. Everything starts off; each line is its own opt-in. */
export function NotifyCard(props: { profile: Profile }) {
  return (
    <div class="flex flex-col gap-2 rounded-box border border-base-300 p-3" aria-label="Notifications">
      <span class="font-medium">Notifications</span>
      <Show when={supabase && syncState().signedIn && syncState().userId} fallback={<span class="text-sm">{copy.needsAccount}</span>}>
        <Show when={pushSupported()} fallback={<span class="text-sm">{copy.unsupported}</span>}>
          <Show when={vapidPublicKey} fallback={<span class="text-sm">{copy.notConfigured}</span>}>
            <NotifyBody client={supabase!} userId={syncState().userId!} vapid={vapidPublicKey!} profile={props.profile} />
          </Show>
        </Show>
      </Show>
    </div>
  );
}

function NotifyBody(props: { client: SupabaseClient; userId: string; vapid: string; profile: Profile }) {
  const [on, setOn] = createSignal<boolean | null>(null);
  const [prefs, setPrefs] = createSignal<NotifyPrefs | null>(null);
  const [note, setNote] = createSignal<string | null>(null);

  // Load once when the card opens. Solid 2 writes apply on the next flush, so read the result, not the signal.
  void (async () => {
    setOn(await hasSubscription());
    const loaded = await readPrefs(props.client, props.userId);
    setPrefs(loaded);
    if (loaded === null) setNote(copy.offline);
  })();

  async function turnOn() {
    const r = await enablePush(props.client, props.userId, props.vapid);
    setNote(r === "denied" ? copy.denied : r === "error" ? copy.offline : null);
    setOn(r === "ok");
    if (r === "ok" && prefs() === null) setPrefs((await readPrefs(props.client, props.userId)) ?? DEFAULT_PREFS);
  }

  async function change(patch: Partial<NotifyPrefs>) {
    const before = prefs() ?? DEFAULT_PREFS;
    const next = { ...before, ...patch };
    setPrefs(next);
    const ok = await savePrefs(props.client, props.userId, next);
    if (!ok) {
      setPrefs(before);
      setNote(copy.offline);
    } else setNote(null);
  }

  const toggle = (label: string, hint: string, key: "remind_workout" | "tell_friends" | "hear_friends") => (
    <label class="label flex w-full cursor-pointer justify-between gap-3 whitespace-normal py-2">
      <span>
        <span class="block font-medium text-base-content">{label}</span>
        <span class="block text-sm">{hint}</span>
      </span>
      <input type="checkbox" class="toggle shrink-0" checked={prefs()?.[key] ?? false} onChange={(e) => void change({ [key]: e.currentTarget.checked })} />
    </label>
  );

  return (
    <>
      <Show
        when={on()}
        fallback={
          <>
            <span class="text-sm">{copy.intro}</span>
            <button type="button" class="btn btn-outline btn-lg w-full" onClick={() => void turnOn()}>
              Turn on notifications
            </button>
          </>
        }
      >
        <Show when={prefs()}>
          {(p) => (
            <>
              {toggle("Remind me to train", copy.remindHint, "remind_workout")}
              <Show when={p().remind_workout}>
                <ReminderDays profile={props.profile} />
                <label class="floating-label">
                  <span>Reminder time</span>
                  <select class="select select-lg w-full" aria-label="Reminder time" value={p().remind_hour} onChange={(e) => void change({ remind_hour: Number(e.currentTarget.value) })}>
                    <For each={REMIND_HOURS}>{(h) => <option value={h}>{formatHour(h)}</option>}</For>
                  </select>
                </label>
              </Show>
              {toggle("Tell my friends when I start", props.profile.share_with_friends ? copy.tellHint : copy.tellNeedsSharing, "tell_friends")}
              {toggle("Friends' starts, questions and high fives", copy.hearHint, "hear_friends")}
            </>
          )}
        </Show>
      </Show>
      <Show when={note()}>
        <span class="text-sm" role="status">
          {note()}
        </span>
      </Show>
    </>
  );
}
