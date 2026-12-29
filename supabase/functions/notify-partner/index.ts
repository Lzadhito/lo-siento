// Edge Function (FB-008, F42): "<name> is working out", questions, answers and high fives. The app calls it when a session starts
// ({ session_id }) or after a question, answer or high five reached the server ({ poke_id }, { answer_id }, { high_five_id }, { invite_id }, { race_id }).
// Who gets it is decided by the database (partner_push_targets, friend_push_targets, poke_push_targets,
// high_five_push_targets, train_invite_push_targets, race_push_targets), and claim_friend_push keeps it to two friend pushes a day:
// both sides opted in, the sender shares, they are friends. The service key never leaves the server.
import { createClient } from "@supabase/supabase-js";
import { answerPayload, askPayload, friendPayload, highFivePayload, invitePayload, partnerPayload, racePayload } from "../_shared/push.ts";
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
  const answer = uuid(body?.answer_id);
  const highFive = uuid(body?.high_five_id);
  const invite = uuid(body?.invite_id);
  const race = uuid(body?.race_id);
  if (!session && !poke && !answer && !highFive && !invite && !race) return json(400, { error: "input" });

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

  type FriendTarget = { user_id: string; endpoint: string; p256dh: string; auth: string };
  /** Drops people who already had their friend pushes for today. */
  const withRoom = async (targets: FriendTarget[] | null) => {
    if (!targets?.length) return [];
    const { data, error } = await admin.rpc("claim_friend_push", { p_users: [...new Set(targets.map((t) => t.user_id))] });
    if (error) return [];
    const ok = new Set<string>(data ?? []);
    return targets.filter((t) => ok.has(t.user_id));
  };

  if (session) {
    const partner = await admin.rpc("partner_push_targets", { sender: user.user.id, session });
    const friends = await admin.rpc("friend_push_targets", { sender: user.user.id, session });
    if (partner.error || friends.error) return json(500, { error: "targets" });
    await send(partner.data, partnerPayload(partner.data?.[0]?.sender_name ?? ""));
    await send(await withRoom(friends.data), friendPayload(friends.data?.[0]?.sender_name ?? ""));
  }
  if (poke) {
    const r = await admin.rpc("poke_push_targets", { sender: user.user.id, poke });
    if (r.error) return json(500, { error: "targets" });
    await send(await withRoom(r.data), askPayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.kind ?? null));
  }
  if (answer) {
    const r = await admin.rpc("answer_push_targets", { sender: user.user.id, poke: answer });
    if (r.error) return json(500, { error: "targets" });
    await send(await withRoom(r.data), answerPayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.answer ?? ""));
  }
  if (highFive) {
    const r = await admin.rpc("high_five_push_targets", { sender: user.user.id, reaction: highFive });
    if (r.error) return json(500, { error: "targets" });
    await send(await withRoom(r.data), highFivePayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.back ?? false));
  }
  if (invite) {
    const r = await admin.rpc("train_invite_push_targets", { sender: user.user.id, invite });
    if (r.error) return json(500, { error: "targets" });
    await send(await withRoom(r.data), invitePayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.answered ?? false));
  }
  if (race) {
    const r = await admin.rpc("race_push_targets", { sender: user.user.id, race });
    if (r.error) return json(500, { error: "targets" });
    await send(await withRoom(r.data), racePayload(r.data?.[0]?.sender_name ?? "", r.data?.[0]?.goal ?? 0, r.data?.[0]?.started ?? false));
  }
  if (gone.length) await admin.from("push_subscriptions").delete().in("endpoint", gone);
  return json(200, { sent });
});
