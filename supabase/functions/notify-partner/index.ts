// Edge Function (FB-008, F42): "<name> is working out" and pokes. The app calls it when a session starts
// ({ session_id }) or after a poke reached the server ({ poke_id }).
// Who gets it is decided by the database (partner_push_targets, friend_push_targets, poke_push_targets):
// both sides opted in, the sender shares, they are friends. The service key never leaves the server.
import { createClient } from "@supabase/supabase-js";
import { friendPayload, partnerPayload, pokePayload } from "../_shared/push.ts";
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
  const uuid = (v: unknown) => (typeof v === "string" && /^[0-9a-f-]{36}$/i.test(v) ? v : null);
  const session = uuid(body?.session_id);
  const poke = uuid(body?.poke_id);
  if (!session && !poke) return json(400, { error: "input" });

  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  setupVapid(env);
  let sent = 0;
  const gone: string[] = [];
  const send = async (targets: { endpoint: string; p256dh: string; auth: string }[] | null, payload: ReturnType<typeof friendPayload>) => {
    if (!targets?.length) return;
    const r = await sendAll(targets, payload);
    sent += r.sent;
    gone.push(...r.gone);
  };

  if (session) {
    const partner = await admin.rpc("partner_push_targets", { sender: user.user.id, session });
    const friends = await admin.rpc("friend_push_targets", { sender: user.user.id, session });
    if (partner.error || friends.error) return json(500, { error: "targets" });
    await send(partner.data, partnerPayload(partner.data?.[0]?.sender_name ?? ""));
    await send(friends.data, friendPayload(friends.data?.[0]?.sender_name ?? ""));
  }
  if (poke) {
    const r = await admin.rpc("poke_push_targets", { sender: user.user.id, poke });
    if (r.error) return json(500, { error: "targets" });
    await send(r.data, pokePayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.line_id ?? 0));
  }
  if (gone.length) await admin.from("push_subscriptions").delete().in("endpoint", gone);
  return json(200, { sent });
});
