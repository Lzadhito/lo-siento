// Edge Function (FB-007): workout reminders. Run every hour by a schedule (docs/SETUP_BACKEND.md),
// with the header `x-cron-secret: <CRON_SECRET>`. Who is due is decided by the database (due_workout_reminders):
// reminders on, this hour (Asia/Jakarta), today in their week plan, no session started today.
import { createClient } from "@supabase/supabase-js";
import { reminderPayload } from "../_shared/push.ts";
import { sendAll, setupVapid } from "../_deno/webpush.ts";

const env = (k: string) => Deno.env.get(k);
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { "Content-Type": "application/json" } });

Deno.serve(async (req) => {
  const secret = env("CRON_SECRET");
  if (!secret || req.headers.get("x-cron-secret") !== secret) return json(401, { error: "secret" });

  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: targets, error } = await admin.rpc("due_workout_reminders");
  if (error) return json(500, { error: "targets" });
  if (!targets?.length) return json(200, { sent: 0 });

  setupVapid(env);
  const { sent, gone } = await sendAll(targets, reminderPayload());
  if (gone.length) await admin.from("push_subscriptions").delete().in("endpoint", gone);
  return json(200, { sent });
});
