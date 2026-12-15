# Tasks

## 1. Database
- [x] 1.1 Migration for all DATA_MODEL tables, RLS, helpers, allowlist, household trigger, keep-latest, doubts reply-only, reactions check, grants. Verify: applies cleanly on Postgres 16.
- [x] 1.2 Storage migration: private `photos` bucket with owner and partner-while-shared read. Verify: reviewed (needs Supabase's storage schema).
- [x] 1.3 RLS tests runnable without an account (`pnpm test:rls`). Verify: 21 checks pass.

## 2. Client sync
- [x] 2.1 `toServer`, `collapse`, `pushOutbox`, `pullShared` with a fake API. Verify: unit tests incl. partner cache removed when hidden.
- [x] 2.2 Supabase wrapper, triggers on open/foreground/online. Verify: typecheck; no client without env vars.
- [x] 2.3 One database per account, first-login move, sign-out guard. Verify: move test.

## 3. UI at 390 px
- [x] 3.1 Settings: account card, share toggle with the privacy note. Verify: component tests.
- [x] 3.2 Partner screen: partner's week (only while shared), cheers, questions to answer. Verify: component tests.
- [x] 3.3 "I'm unsure" on the exercise screen. Verify: component test.

## 4. Wrap-up
- [x] 4.1 Setup guide for the Supabase project, Google login, allowlist, Netlify env vars. Verify: reviewed.
- [x] 4.2 Run `typecheck`, `test`, `test:rls`, `build`, Playwright offline. Verify: all pass; report failures exactly as they are.
