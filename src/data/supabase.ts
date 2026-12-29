import "./authReturn"; // first: reads the sign-in answer from the URL before Supabase cleans it
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { RefusedError, type SyncApi } from "./sync";
import type { FriendProgress, Person } from "./types";

// Public by design: privacy is enforced by RLS, not by hiding these (ARCHITECTURE.md).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Null when the build has no Supabase settings: the app then stays fully local, with no network calls. */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;

function check<T>(r: { data: T | null; error: { message: string; code?: string } | null }): T {
  if (r.error?.code === "42501") throw new RefusedError(r.error.message); // an access rule said no
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

const PAGE = 500;

export function supabaseApi(client: SupabaseClient): SyncApi {
  return {
    async upsert(table, rows) {
      check(await client.from(table).upsert(rows));
    },
    async machines() {
      return check(await client.from("gym_machines").select("*").is("deleted_at", null));
    },
    async friends() {
      return check(await client.rpc("my_friends"));
    },
    async friendFeed() {
      return check(await client.rpc("friend_feed"));
    },
    async friendMoves() {
      const r = await client.rpc("friend_moves");
      // The function isn't on this server yet: nothing to show, and the rest of the sync goes on.
      return r.error?.code === "PGRST202" ? [] : check(r);
    },
    async togetherDays() {
      const r = await client.rpc("together_days");
      return r.error?.code === "PGRST202" ? [] : check(r); // not on this server yet, as above
    },
    async friendLevelUps() {
      const r = await client.rpc("friend_level_ups");
      return r.error?.code === "PGRST202" ? [] : check(r); // not on this server yet, as above
    },
    async friendQuiet() {
      const r = await client.rpc("friend_quiet");
      return r.error?.code === "PGRST202" ? [] : check(r);
    },
    async pokes(userId) {
      const since = new Date(Date.now() - 8 * 24 * 60 * 60 * 1000).toISOString();
      return check(await client.from("pokes").select("*").or(`from_user.eq.${userId},to_user.eq.${userId}`).gt("created_at", since).is("deleted_at", null));
    },
    async answerPoke(id, answer) {
      check(await client.rpc("answer_poke", { p_poke: id, p_answer: answer }));
    },
    async myDoubtReplies(userId) {
      return check(await client.from("doubts").select("id, reply, replied_at, updated_at").eq("user_id", userId).not("reply", "is", null));
    },
    async reactions(userId) {
      return check(await client.from("reactions").select("*").or(`from_user.eq.${userId},to_user.eq.${userId}`));
    },
    async ownRows(table, userId, since) {
      // Supabase returns at most 1000 rows per request, so ask page by page. `user_id` is spelled out because
      // the access rules alone may also return rows someone else shares.
      const rows: Record<string, unknown>[] = [];
      for (;;) {
        let q = client.from(table).select("*").eq("user_id", userId);
        if (since) q = q.gte("updated_at", since);
        const page: Record<string, unknown>[] = check(await q.order("updated_at").order("id").range(rows.length, rows.length + PAGE - 1));
        rows.push(...page);
        if (page.length < PAGE) return rows;
      }
    },
  };
}

/**
 * F42 friend actions that change who can see what. They need signal and go straight to the server,
 * which decides everything (security-definer functions). Each returns false when it couldn't be done.
 */
export type FriendAction =
  | { kind: "follow"; user: string }
  | { kind: "respond"; id: string; accept: boolean }
  /** Ends a friendship for both, or takes back a request I sent. */
  | { kind: "unfollow"; id: string };

export async function friendAction(client: SupabaseClient, a: FriendAction): Promise<boolean> {
  const r =
    a.kind === "follow"
      ? await client.rpc("follow_user", { p_user: a.user })
      : a.kind === "respond"
        ? await client.rpc("respond_friend", { p_id: a.id, p_accept: a.accept })
        : await client.rpc("unfriend", { p_id: a.id });
  return !r.error;
}

/** FB-057: people whose name has these letters. Throws when it can't be reached. */
export async function findPeople(client: SupabaseClient, query: string): Promise<Person[]> {
  return check(await client.rpc("find_people", { p_query: query }));
}

/** FB-053: a friend's shared progress. Null: not (or no longer) a friend. Throws when it can't be reached. */
export async function friendProgress(client: SupabaseClient, userId: string): Promise<FriendProgress | null> {
  return check(await client.rpc("friend_progress", { p_user: userId }));
}

/** cp08: the Edge Function call. Returns null on any failure; the entry stays pending. */
export function supabaseEstimator(client: SupabaseClient) {
  return async (req: { text: string; references: unknown[] }) => {
    const { data, error } = await client.functions.invoke("estimate-food", { body: req });
    return error ? null : data;
  };
}

/** "Delete my account": the server removes photos, rows and the login. False when it couldn't be done. */
export async function deleteAccountOnServer(client: SupabaseClient): Promise<boolean> {
  const { data, error } = await client.functions.invoke("delete-account", { method: "POST" });
  return !error && data?.deleted === true;
}
