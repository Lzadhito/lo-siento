// CONTENT.md "AI test": runs the 20 known foods through the model and reports the difference per item.
// Pass: median difference <= 25% (assumption). Run locally, never in CI (it spends API calls):
//   MODEL_API_KEY=... node scripts/ai-food-test.ts
// Optional: MODEL_NAME, MODEL_BASE_URL, MODEL_REASONING_EFFORT (same defaults as the Edge Function).
import { readFileSync } from "node:fs";
import { buildMessages, estimateJsonSchema, median, parseEstimate, percentDiff } from "../supabase/functions/_shared/estimate.ts";

const PASS_MEDIAN = 25;
const key = process.env.MODEL_API_KEY;
if (!key) {
  console.error("Set MODEL_API_KEY.");
  process.exit(1);
}
type Known = { text: string; kcal: number | null; protein_g: number | null; source: string | null };
const foods: Known[] = JSON.parse(readFileSync(new URL("../supabase/tests/ai-foods.json", import.meta.url), "utf8")).foods;
const known = foods.filter((f) => f.kcal !== null && f.source);
if (known.length === 0) {
  console.error("No food in supabase/tests/ai-foods.json has a known value and source yet.");
  process.exit(1);
}

const diffs: number[] = [];
for (const f of known) {
  const res = await fetch(`${process.env.MODEL_BASE_URL ?? "https://api.meta.ai/v1"}/chat/completions`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.MODEL_NAME ?? "muse-ember-1.1",
      messages: buildMessages({ text: f.text, references: [] }),
      response_format: { type: "json_schema", json_schema: { name: "food_estimate", strict: true, schema: estimateJsonSchema } },
      reasoning_effort: process.env.MODEL_REASONING_EFFORT ?? "low",
      temperature: 0.2,
      max_tokens: 800,
    }),
  });
  const body = res.ok ? await res.json() : null;
  const e = parseEstimate(body?.choices?.[0]?.message?.content ?? "");
  if (!e) {
    console.log(`${f.text}: no valid answer (HTTP ${res.status})`);
    continue;
  }
  const d = percentDiff(e.kcal_total, f.kcal!);
  diffs.push(d);
  console.log(`${f.text}: estimate ${e.kcal_total} kcal (${e.kcal_min}-${e.kcal_max}), known ${f.kcal} → ${d}% off`);
}
const m = median(diffs);
console.log(`\n${diffs.length} of ${known.length} answered. Median difference: ${m ?? "-"}%. ${m !== null && m <= PASS_MEDIAN ? "PASS" : "NOT YET"} (threshold ${PASS_MEDIAN}%)`);
process.exit(m !== null && m <= PASS_MEDIAN ? 0 : 1);
