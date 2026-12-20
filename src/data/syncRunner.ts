import { createSignal } from "solid-js";
import { adoptAccount } from "./account";
import { list, update } from "./repo";
import { pullShared, pushOutbox } from "./sync";
import { supabase, supabaseApi, supabaseEstimator } from "./supabase";
import { estimatePending } from "../features/food/estimate";
import { announcePoke } from "../features/notify/push";
import { db } from "./db";

export type SyncState = { signedIn: boolean; email: string | null; userId: string | null; lastSync: string | null; error: string | null; left: number };
const [state, setState] = createSignal<SyncState>({ signedIn: false, email: null, userId: null, lastSync: null, error: null, left: 0 });
export const syncState = state;

let running = false;

/** Push then pull. Runs on open, on return to the foreground and when back online (no Background Sync: iOS). */
export async function syncNow(): Promise<void> {
  if (!supabase || running || !navigator.onLine) return;
  const { data } = await supabase.auth.getSession();
  const user = data.session?.user;
  if (!user) return;
  running = true;
  try {
    const profile = (await list("profiles"))[0];
    if (profile && profile.user_id !== user.id) await update("profiles", profile.id, { user_id: user.id });
    const api = supabaseApi(supabase);
    const { data: me } = await supabase.from("profiles").select("household_id").eq("user_id", user.id).maybeSingle();
    const ctx = { userId: user.id, householdId: (me?.household_id as string | undefined) ?? null };
    const pokesWaiting = (await db.outbox.where("table").equals("pokes").toArray()).map((e) => e.row_id);
    const { left } = await pushOutbox(api, ctx);
    // F42: a poke that just reached the server may also be a push, if the friend turned that on.
    const stillWaiting = new Set((await db.outbox.where("table").equals("pokes").toArray()).map((e) => e.row_id));
    for (const id of new Set(pokesWaiting)) if (!stillWaiting.has(id)) void announcePoke(supabase, id);
    // The first push creates the profile; ask again for the household it was placed in.
    if (!ctx.householdId) {
      const again = await supabase.from("profiles").select("household_id").eq("user_id", user.id).maybeSingle();
      ctx.householdId = (again.data?.household_id as string | undefined) ?? null;
    }
    await pullShared(api, ctx);
    // Free-text entries saved offline get their estimate now (cp08), then go out with the next push.
    if (profile && (await estimatePending(profile.id, supabaseEstimator(supabase))) > 0) await pushOutbox(api, ctx);
    setState({ ...state(), lastSync: new Date().toISOString(), error: null, left });
  } catch (e) {
    setState({ ...state(), error: e instanceof Error ? e.message : String(e) });
  } finally {
    running = false;
  }
}

export function startSync(): void {
  if (!supabase) return;
  const client = supabase;
  client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    setState({ ...state(), signedIn: !!user, email: user?.email ?? null, userId: user?.id ?? null });
    if (!user) return;
    // Defer: Supabase asks not to await other calls inside this callback.
    setTimeout(async () => {
      if (await adoptAccount(user.id)) location.reload();
      else void syncNow();
    }, 0);
  });
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && void syncNow());
  window.addEventListener("online", () => void syncNow());
}

export async function signIn(): Promise<void> {
  await supabase?.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/settings" } });
}

/** Sign out deletes this account's data from the phone, so it only goes once everything is sent. */
export async function signOut(force = false): Promise<{ ok: boolean; left: number }> {
  if (!supabase) return { ok: true, left: 0 };
  await syncNow();
  const left = await db.outbox.count();
  if (left > 0 && !force) return { ok: false, left };
  await supabase.auth.signOut();
  const { forgetAccount } = await import("./account");
  await forgetAccount();
  location.reload();
  return { ok: true, left };
}
