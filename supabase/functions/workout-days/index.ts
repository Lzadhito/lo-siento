// Edge Function: the days the caller worked out, for the workout habit in Istiqamah. Read only.
// The caller is signed in to Istiqamah, not here, so deploy it with --no-verify-jwt; the token is checked below.
// Secrets: ISTIQAMAH_SUPABASE_URL, ISTIQAMAH_SUPABASE_ANON_KEY (both public values).
import { createClient } from "@supabase/supabase-js";
import { istiqamahEmail, sinceDay } from "../_shared/istiqamah.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json", "Cache-Control": "no-store" } });
const env = (k: string) => Deno.env.get(k);

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "GET") return json(405, { error: "method" });
  const url = env("ISTIQAMAH_SUPABASE_URL");
  const anonKey = env("ISTIQAMAH_SUPABASE_ANON_KEY");
  if (!url || !anonKey) return json(503, { error: "setup" });
  try {
    const email = await istiqamahEmail({ url, anonKey }, req.headers.get("Authorization"));
    if (!email) return json(401, { error: "login" });
    const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
    const { data, error } = await admin.rpc("workout_days_by_email", { p_email: email, p_since: sinceDay(new URL(req.url).searchParams.get("since")) });
    if (error) throw new Error(error.message);
    return json(200, { workout: data });
  } catch (e) {
    console.error("workout-days failed", e);
    return json(502, { error: "days" });
  }
});
