import { createSignal } from "solid-js";
import { activeAccount, adoptAccount, forgetAccount } from "./account";
import { clearSignInStarted, markSignInStarted } from "./authReturn";
import { list, update } from "./repo";
import { pullOwn, pullProfile, pullShared, pushOutbox, wasRestored } from "./sync";
import { deleteAccountOnServer, supabase, supabaseApi, supabaseEstimator } from "./supabase";
import { estimatePending } from "../features/food/estimate";
import { announceAnswer, announceHighFive, announceQuestion } from "../features/notify/push";
import { db, dbNameFor } from "./db";
import { HIGH_FIVE } from "../domain/friends/highFive";

export type SyncState = {
  /** False until we know whether someone is signed in. */
  ready: boolean;
  signedIn: boolean;
  email: string | null;
  userId: string | null;
  /** This phone has fetched the account's own data at least once. */
  restored: boolean;
  lastSync: string | null;
  error: string | null;
  left: number;
};
const [state, setState] = createSignal<SyncState>({ ready: !supabase, signedIn: false, email: null, userId: null, restored: false, lastSync: null, error: null, left: 0 });
const patch = (p: Partial<SyncState>) => setState((s) => ({ ...s, ...p }));
export const syncState = state;

/** Someone signed in on this phone and their data hasn't arrived yet, so "no profile" doesn't mean "new here". */
export const awaitingRestore = () => !!supabase && (state().signedIn || activeAccount() !== null) && !state().restored;

let running = false;
/** Something was saved while a sync was under way: run once more, so a high five doesn't wait for the next open. */
let again = false;
/** Set while an account is being deleted, so a sync can't put rows back. */
let stopped = false;

/** Push then pull. Runs on open, on return to the foreground and when back online (no Background Sync: iOS). */
export async function syncNow(): Promise<void> {
  if (!supabase || stopped || !navigator.onLine) return;
  if (running) {
    again = true;
    return;
  }
  running = true;
  try {
    const { data } = await supabase.auth.getSession();
    const user = data.session?.user;
    // Right after sign-in the app may still have the guest database open; it reloads into the account's own.
    if (!user || db.name !== dbNameFor(user.id)) return;
    const api = supabaseApi(supabase);
    // First: if the account already has a profile, it replaces one made on this phone.
    const ctx = { userId: user.id, ...(await pullProfile(api, user.id)) };
    const profile = (await list("profiles"))[0];
    if (profile && profile.user_id !== user.id) await update("profiles", profile.id, { user_id: user.id });
    const waitingIn = async (table: "pokes" | "reactions") => new Set((await db.outbox.where("table").equals(table).toArray()).map((e) => e.row_id));
    const pokes = await waitingIn("pokes");
    const cheers = await waitingIn("reactions");
    const { left } = await pushOutbox(api, ctx);
    // A question, answer or high five that just reached the server may also be a push, if the friend turned that on.
    const pokesLeft = await waitingIn("pokes");
    const cheersLeft = await waitingIn("reactions");
    for (const id of pokes) if (!pokesLeft.has(id)) void ((await db.pokes.get(id))?.to_user === user.id ? announceAnswer : announceQuestion)(supabase, id);
    for (const id of cheers) if (!cheersLeft.has(id) && (await db.reactions.get(id))?.emoji === HIGH_FIVE) void announceHighFive(supabase, id);
    await pullOwn(api, user.id);
    patch({ restored: true });
    // The first push creates the profile; ask again for the household it was placed in.
    if (!ctx.householdId) ctx.householdId = (await pullProfile(api, user.id)).householdId;
    await pullShared(api, ctx);
    // Free-text entries saved offline get their estimate now (cp08), then go out with the next push.
    if (profile && (await estimatePending(profile.id, supabaseEstimator(supabase))) > 0) await pushOutbox(api, ctx);
    patch({ lastSync: new Date().toISOString(), error: null, left });
  } catch (e) {
    patch({ error: e instanceof Error ? e.message : String(e) });
  } finally {
    running = false;
    if (again) {
      again = false;
      void syncNow();
    }
  }
}

export function startSync(): void {
  if (!supabase) return;
  const client = supabase;
  const restoredBefore = wasRestored().catch(() => false);
  client.auth.onAuthStateChange((_event, session) => {
    const user = session?.user ?? null;
    // Defer: Supabase asks not to await other calls inside this callback.
    setTimeout(async () => {
      if (user) clearSignInStarted();
      // Known before `ready`, so a phone that already has its data never flashes the restore screen.
      const restored = (await restoredBefore) || state().restored;
      patch({ ready: true, signedIn: !!user, email: user?.email ?? null, userId: user?.id ?? null, restored });
      if (!user) return;
      if (await adoptAccount(user.id)) location.reload();
      else void syncNow();
    }, 0);
  });
  document.addEventListener("visibilitychange", () => document.visibilityState === "visible" && void syncNow());
  window.addEventListener("online", () => void syncNow());
}

/** Leaves for Google and comes back to /login, which waits for the data and shows any problem. */
export async function signIn(): Promise<void> {
  if (!supabase) return;
  // Leaving without signal would strand the person on a browser error page.
  if (!navigator.onLine) return location.assign("/login?error=offline");
  markSignInStarted();
  const { error } = await supabase.auth.signInWithOAuth({ provider: "google", options: { redirectTo: location.origin + "/login" } });
  if (error) location.assign("/login?error=failed");
}

/** Sign out deletes this account's data from the phone, so it only goes once everything is sent. */
export async function signOut(force = false): Promise<{ ok: boolean; left: number }> {
  if (!supabase) return { ok: true, left: 0 };
  await syncNow();
  const left = await db.outbox.count();
  if (left > 0 && !force) return { ok: false, left };
  await supabase.auth.signOut();
  await forgetAccount();
  location.reload();
  return { ok: true, left };
}

/** Deletes the account on the server, then everything on this phone. False: nothing was deleted here, try again. */
export async function deleteAccount(): Promise<boolean> {
  if (!supabase || !navigator.onLine) return false;
  stopped = true;
  // Let a sync that is already under way finish first, or it could write after the delete.
  while (running) await new Promise((r) => setTimeout(r, 100));
  if (!(await deleteAccountOnServer(supabase))) {
    stopped = false;
    return false;
  }
  await supabase.auth.signOut({ scope: "local" });
  await forgetAccount();
  location.reload();
  return true;
}
