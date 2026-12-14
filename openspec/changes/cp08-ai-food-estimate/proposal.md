# Proposal: CP08 AI food estimate (1 Jan, after launch)

**Third party: Meta Model API. Human: API key, read the official docs, pricing and data terms.**

## Why
Free-text food logging (F13) is the fastest path for unknown foods. Until now those entries sit as `pending`.

## What Changes
- Edge Function `estimate-food`: checks login, daily call limit, sends only the food text + local reference list, JSON schema output, re-validated with Zod. Model name from env, key as a secret.
- F13 AI path: components + estimate + range, correctable and savable to "my food".
- Pending entries are estimated once online.
- 20-food test script.

## Capabilities

### New Capabilities
- `nutrition/ai-estimate`

### Modified Capabilities
- `nutrition/food-log`: pending free-text entries get estimated.

## Impact
- `supabase/functions/estimate-food`. Depends on CP07 (auth).
