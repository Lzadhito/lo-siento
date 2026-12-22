// Edge Function: "Delete my account". Removes the caller's photos, rows and login. Takes no input: the account is
// always the one that is signed in. The service key never leaves the server.
import { createClient } from "@supabase/supabase-js";
import { deleteAccount } from "../_shared/deleteAccount.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const env = (k: string) => Deno.env.get(k);

function check<T>(r: { data: T; error: { message: string } | null }): T {
  if (r.error) throw new Error(r.error.message);
  return r.data;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method" });

  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { error: "login" });
  const asUser = createClient(env("SUPABASE_URL")!, env("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: user } = await asUser.auth.getUser();
  if (!user.user) return json(401, { error: "login" });

  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  const bucket = admin.storage.from("photos");
  // Storage lists one folder at a time; entries without an id are folders.
  const filesIn = async (folder: string): Promise<string[]> => {
    const entries = check(await bucket.list(folder, { limit: 100 })) ?? [];
    const found: string[] = [];
    for (const e of entries) found.push(...(e.id ? [`${folder}/${e.name}`] : await filesIn(`${folder}/${e.name}`)));
    return found;
  };
  try {
    await deleteAccount(
      {
        photos: filesIn,
        removePhotos: async (paths) => void check(await bucket.remove(paths)),
        deleteRows: async (person) => void check(await admin.rpc("delete_account_rows", { person })),
        deleteUser: async (id) => void check(await admin.auth.admin.deleteUser(id)),
      },
      user.user.id,
    );
  } catch (e) {
    console.error("delete-account failed", e);
    return json(500, { error: "delete" });
  }
  return json(200, { deleted: true });
});
