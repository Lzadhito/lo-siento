import type { SupabaseClient } from "@supabase/supabase-js";

/**
 * FB-007 / FB-008: web push. Everything here needs signal and a signed-in account; nothing at the gym
 * depends on it. Who gets a push is decided by the database (supabase/migrations/*_push.sql).
 */
export type NotifyPrefs = { remind_workout: boolean; remind_hour: number; tell_friends: boolean; hear_friends: boolean };
export const DEFAULT_PREFS: NotifyPrefs = { remind_workout: false, remind_hour: 7, tell_friends: false, hear_friends: false };
export const REMIND_HOURS = Array.from({ length: 17 }, (_, i) => i + 5); // 05:00-21:00 Asia/Jakarta

export const vapidPublicKey = (import.meta.env.VITE_VAPID_PUBLIC_KEY as string | undefined) ?? null;

export function pushSupported(g: { navigator?: Navigator } & Record<string, unknown> = globalThis as never): boolean {
  return !!g.navigator && "serviceWorker" in g.navigator && "PushManager" in g && "Notification" in g;
}

/** VAPID keys are URL-safe base64; the Push API wants bytes. */
export function urlBase64ToBytes(base64: string): Uint8Array<ArrayBuffer> {
  const padded = (base64 + "=".repeat((4 - (base64.length % 4)) % 4)).replace(/-/g, "+").replace(/_/g, "/");
  const raw = atob(padded);
  const out = new Uint8Array(new ArrayBuffer(raw.length));
  for (let i = 0; i < raw.length; i++) out[i] = raw.charCodeAt(i);
  return out;
}

export const formatHour = (h: number) => `${String(h).padStart(2, "0")}:00`;

/** Asks for permission, subscribes this phone and stores the subscription (owner-only RLS). */
export async function enablePush(client: SupabaseClient, userId: string, key: string): Promise<"ok" | "denied" | "error"> {
  try {
    if ((await Notification.requestPermission()) !== "granted") return "denied";
    const reg = await navigator.serviceWorker.ready;
    const sub = (await reg.pushManager.getSubscription()) ?? (await reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: urlBase64ToBytes(key) }));
    const json = sub.toJSON();
    const { error } = await client.from("push_subscriptions").upsert(
      { user_id: userId, endpoint: sub.endpoint, p256dh: json.keys?.p256dh, auth: json.keys?.auth, updated_at: new Date().toISOString() },
      { onConflict: "endpoint" },
    );
    return error ? "error" : "ok";
  } catch {
    return "error";
  }
}

export async function hasSubscription(): Promise<boolean> {
  try {
    if (Notification.permission !== "granted") return false;
    const reg = await navigator.serviceWorker.ready;
    return (await reg.pushManager.getSubscription()) !== null;
  } catch {
    return false;
  }
}

export async function readPrefs(client: SupabaseClient, userId: string): Promise<NotifyPrefs | null> {
  const { data, error } = await client.from("notify_prefs").select("remind_workout, remind_hour, tell_friends, hear_friends").eq("user_id", userId).maybeSingle();
  if (error) return null;
  return { ...DEFAULT_PREFS, ...(data ?? {}) };
}

export async function savePrefs(client: SupabaseClient, userId: string, prefs: NotifyPrefs): Promise<boolean> {
  const { error } = await client.from("notify_prefs").upsert({ user_id: userId, ...prefs, updated_at: new Date().toISOString() });
  return !error;
}

/** FB-049: after a question reaches the server. The server checks the friend opted in; any failure is ignored. */
export async function announceQuestion(client: SupabaseClient, pokeId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { poke_id: pokeId } });
  } catch {
    // Offline or not deployed: they still see it on their Friends page.
  }
}

/** FB-049: after an answer reaches the server, for whoever asked. */
export async function announceAnswer(client: SupabaseClient, pokeId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { answer_id: pokeId } });
  } catch {
    // Offline or not deployed: they still see it in the app.
  }
}

/** FB-083: after an invite to train, or a yes to one. The server checks the friend opted in. */
export async function announceInvite(client: SupabaseClient, inviteId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { invite_id: inviteId } });
  } catch {
    // Not deployed: they still see it in the app.
  }
}

/** FB-083: after asking for a race, naming another goal, or a yes. The server checks the friend opted in. */
export async function announceRace(client: SupabaseClient, raceId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { race_id: raceId } });
  } catch {
    // Not deployed: they still see it in the app.
  }
}

/** FB-049: after a high five (or a hand back) reaches the server. The server checks the friend opted in. */
export async function announceHighFive(client: SupabaseClient, reactionId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { high_five_id: reactionId } });
  } catch {
    // Offline or not deployed: they still see it in the app.
  }
}

/** FB-008 / F42: after a session starts. The server checks both opt-ins; any failure (offline) is ignored. */
export async function announceStart(client: SupabaseClient, sessionId: string): Promise<void> {
  try {
    await client.functions.invoke("notify-partner", { body: { session_id: sessionId } });
  } catch {
    // Offline or not deployed: nothing to do.
  }
}
