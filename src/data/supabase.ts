import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { SyncApi } from "./sync";

// Public by design: privacy is enforced by RLS, not by hiding these (ARCHITECTURE.md).
const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

/** Null when the build has no Supabase settings: the app then stays fully local, with no network calls. */
export const supabase: SupabaseClient | null = url && anonKey ? createClient(url, anonKey, { auth: { persistSession: true, detectSessionInUrl: true } }) : null;

function check<T>(r: { data: T | null; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data as T;
}

export function supabaseApi(client: SupabaseClient): SyncApi {
  return {
    async upsert(table, rows) {
      check(await client.from(table).upsert(rows));
    },
    async members() {
      return check(await client.rpc("household_members"));
    },
    async partnerSessions(userId) {
      return check(
        await client.from("workout_sessions").select("id, user_id, template, variant, finished_at").eq("user_id", userId).not("finished_at", "is", null).is("deleted_at", null),
      );
    },
    async machines() {
      return check(await client.from("gym_machines").select("*").is("deleted_at", null));
    },
    async partnerDoubts(userId) {
      return check(await client.from("doubts").select("id, user_id, exercise_id, question, reply, replied_at, created_at").eq("user_id", userId).is("deleted_at", null));
    },
    async myDoubtReplies(userId) {
      return check(await client.from("doubts").select("id, reply, replied_at, updated_at").eq("user_id", userId).not("reply", "is", null));
    },
    async reactionsTo(userId) {
      return check(await client.from("reactions").select("*").eq("to_user", userId).is("deleted_at", null));
    },
  };
}

/** Partner actions that need signal: they go straight to the server. */
export async function sendReaction(client: SupabaseClient, row: { from_user: string; to_user: string; session_id: string; emoji: string }) {
  const now = new Date().toISOString();
  check(await client.from("reactions").insert({ id: crypto.randomUUID(), ...row, created_at: now, updated_at: now }));
}

export async function replyToDoubt(client: SupabaseClient, id: string, reply: string) {
  const now = new Date().toISOString();
  check(await client.from("doubts").update({ reply, replied_at: now, updated_at: now }).eq("id", id));
}

/** cp08: the Edge Function call. Returns null on any failure; the entry stays pending. */
export function supabaseEstimator(client: SupabaseClient) {
  return async (req: { text: string; references: unknown[] }) => {
    const { data, error } = await client.functions.invoke("estimate-food", { body: req });
    return error ? null : data;
  };
}
