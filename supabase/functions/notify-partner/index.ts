// Edge Function (FB-008): "my partner started a session". The app calls it when a session starts.
// Who gets it is decided by the database (partner_push_targets): both people opted in, the sender shares,
// same household, the session is the sender's and just started. The service key never leaves the server.
import { createClient } from "@supabase/supabase-js";
import { partnerPayload } from "../_shared/push.ts";
import { sendAll, setupVapid } from "../_deno/webpush.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const env = (k: string) => Deno.env.get(k);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method" });

  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { error: "login" });
  const asUser = createClient(env("SUPABASE_URL")!, env("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: user } = await asUser.auth.getUser();
  if (!user.user) return json(401, { error: "login" });

  const body = await req.json().catch(() => null);
  const session = typeof body?.session_id === "string" ? body.session_id : null;
  if (!session || !/^[0-9a-f-]{36}$/i.test(session)) return json(400, { error: "input" });

  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: targets, error } = await admin.rpc("partner_push_targets", { sender: user.user.id, session });
  if (error) return json(500, { error: "targets" });
  if (!targets?.length) return json(200, { sent: 0 });

  setupVapid(env);
  const { sent, gone } = await sendAll(targets, partnerPayload(targets[0].sender_name ?? ""));
  if (gone.length) await admin.from("push_subscriptions").delete().in("endpoint", gone);
  return json(200, { sent });
});
