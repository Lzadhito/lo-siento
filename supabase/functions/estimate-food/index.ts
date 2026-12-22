// Edge Function: calorie/protein estimate from free text (cp08). The model key never leaves the server (CLAUDE.md rule 4).
// Env (Supabase secrets): MODEL_API_KEY, MODEL_NAME (default muse-ember-1.1), MODEL_BASE_URL (default https://api.meta.ai/v1),
// MODEL_REASONING_EFFORT (default "low"), AI_DAILY_LIMIT (per person, default 10),
// AI_GLOBAL_DAILY_LIMIT (whole app, default 200). SUPABASE_URL, SUPABASE_ANON_KEY and SUPABASE_SERVICE_ROLE_KEY are provided by Supabase.
import { createClient } from "@supabase/supabase-js";
import { buildMessages, estimateJsonSchema, parseEstimate, RequestSchema } from "../_shared/estimate.ts";
import { aiLimits } from "../_shared/limits.ts";

const cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};
const json = (status: number, body: unknown) => new Response(JSON.stringify(body), { status, headers: { ...cors, "Content-Type": "application/json" } });
const env = (k: string, d?: string) => Deno.env.get(k) ?? d;

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors });
  if (req.method !== "POST") return json(405, { error: "method" });

  // 1. Signed-in users only.
  const auth = req.headers.get("Authorization");
  if (!auth) return json(401, { error: "login" });
  const client = createClient(env("SUPABASE_URL")!, env("SUPABASE_ANON_KEY")!, { global: { headers: { Authorization: auth } } });
  const { data: user } = await client.auth.getUser();
  if (!user.user) return json(401, { error: "login" });

  // 2. Only the food text and the reference list are accepted.
  const parsed = RequestSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return json(400, { error: "input" });

  // 3. Daily limits, per person and for the whole app. Counted with the service role: the app itself can't call this.
  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: allowed, error: limitError } = await admin.rpc("use_ai_call", { person: user.user.id, ...aiLimits((k) => env(k)) });
  if (limitError) return json(500, { error: "limit" });
  if (!allowed) return json(429, { error: "daily_limit" });

  // 4. Ask the model for JSON with a schema, as little reasoning as works.
  const res = await fetch(`${env("MODEL_BASE_URL", "https://api.meta.ai/v1")}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${env("MODEL_API_KEY")}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: env("MODEL_NAME", "muse-ember-1.1"),
      messages: buildMessages(parsed.data),
      response_format: { type: "json_schema", json_schema: { name: "food_estimate", strict: true, schema: estimateJsonSchema } },
      reasoning_effort: env("MODEL_REASONING_EFFORT", "low"),
      temperature: 0.2,
      max_tokens: 800,
    }),
  });
  if (!res.ok) return json(502, { error: "model", status: res.status });
  const body = await res.json().catch(() => null);
  const text: unknown = body?.choices?.[0]?.message?.content;

  // 5. Re-validate. Anything off is an error; the app keeps the entry pending.
  const estimate = typeof text === "string" ? parseEstimate(text) : null;
  if (!estimate) return json(502, { error: "shape" });
  return json(200, estimate);
});
