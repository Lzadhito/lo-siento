// Edge Function: the days the caller worked out, for the workout habit in Istiqamah. Read only.
// The caller is signed in to Istiqamah, not here, so deploy it with --no-verify-jwt; the token is checked below.
// Needs no secrets of its own. ISTIQAMAH_SUPABASE_URL and ISTIQAMAH_SUPABASE_ANON_KEY point it at another Istiqamah.
import { createClient } from "@supabase/supabase-js";
import { ISTIQAMAH, istiqamahEmail, sinceDay } from "../_shared/istiqamah.ts";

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
  const istiqamah = { url: env("ISTIQAMAH_SUPABASE_URL") || ISTIQAMAH.url, anonKey: env("ISTIQAMAH_SUPABASE_ANON_KEY") || ISTIQAMAH.anonKey };
  try {
    const email = await istiqamahEmail(istiqamah, req.headers.get("Authorization"));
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
