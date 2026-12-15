# Tasks

## 1. Shared logic (tests first)
- [x] 1.1 Request/output schemas, prompt, parser, % difference and median. Verify: unit tests.

## 2. Server
- [x] 2.1 Edge Function `estimate-food`: login, input check, daily limit, model call with JSON schema, re-validation. Verify: `deno check` passes.
- [x] 2.2 Migration: `kcal_min`/`kcal_max`, `ai_calls`, `use_ai_call`. Verify: RLS script checks the limit per person.

## 3. App
- [x] 3.1 Estimate pending entries after sync and right after saving text online; failures stay pending. Verify: unit tests with a fake estimator.
- [x] 3.2 Show components, estimate and range; Fix marks corrected; Save as my food. Verify: component test.

## 4. Wrap-up
- [x] 4.1 20-food test script and the empty known-values file. Verify: script refuses to run without known values.
- [x] 4.2 Run `typecheck`, `test`, `test:rls`, `build`, Playwright. Verify: all pass; report failures exactly as they are.
