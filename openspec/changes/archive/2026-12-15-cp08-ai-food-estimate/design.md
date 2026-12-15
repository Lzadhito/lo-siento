# Design

## Context
cp03 saves free text without numbers as `pending`. cp07 adds login, sync and an `estimate-food` folder placeholder. ARCHITECTURE.md fixes the contract: model name in env, key as a secret, login check, daily limit, only text + reference list sent, JSON schema output re-validated with Zod.

## Goals / Non-Goals
**Goals:** the Edge Function; pending entries estimated once online; components + estimate + range shown; correction and save as my food; the 20-food test script.
**Non-Goals:** photos (later), streaming, estimating anything but calories/protein.

## Decisions
1. **One shared module** `supabase/functions/_shared/estimate.ts` (zod only): request schema, output schema, JSON schema for the model, prompt, parser, test math. Used by the function (Deno, `deno.json` maps `zod`), the app and the test script, and unit-tested with Vitest.
2. **Request format.** OpenAI-style `POST {MODEL_BASE_URL}/chat/completions` with `Authorization: Bearer`, `response_format: json_schema (strict)`, `reasoning_effort` (default `low`), `temperature 0.2`, `max_tokens 800`. Meta's official docs page couldn't be loaded from here; the shape follows LiteLLM / OpenRouter / AIMLAPI docs for Meta models. Every value is an env var so it can be adjusted without code. Must be checked against the official docs before production (ARCHITECTURE.md already says so).
3. **Model name** default `muse-ember-1.1` (ARCHITECTURE.md). Third-party listings show `muse-ember` and `muse-spark-1.1`; set `MODEL_NAME` to whatever the official docs list.
4. **Daily limit** in the database: `use_ai_call(limit)` counts per person per Jakarta day in `ai_calls` (RLS: own rows only). Default 40 (assumption).
5. **Client:** `estimatePending` runs after each sync and right after saving text when online; a failure leaves the entry pending. The answer is validated again on the phone. Range stored in new `kcal_min` / `kcal_max` columns.
6. **Correction:** "Fix" edits kcal/protein; on an AI entry it sets `corrected: true` (counted in the Summary). "Save" turns it into my food.
7. **20-food test:** `pnpm test:ai` reads `supabase/tests/ai-foods.json`. Known values are left empty on purpose (rule 7) for a person to fill from labels or TKPI with a source; items without a value are skipped.

## Risks / Trade-offs
- Request format unverified against the official docs → env-configurable, flagged in the PR and setup doc.
- Cost → low reasoning effort, small max tokens, daily limit.

## Open Questions
- Exact model id and whether `reasoning_effort: "minimal"` is accepted.
