# Design

## Context

See proposal.md for why. Today:
- `enforce_allowlist` on `auth.users` blocks unknown emails, and `set_household` copies the household from `allowed_emails`.
- `signIn()` sends Google back to `/settings`. Supabase puts any error in the URL and nothing reads it.
- `adoptAccount()` moves guest data into the account's own Dexie database on first sign-in.
- `syncNow()` pushes the outbox and pulls only shared rows (partner, machines, reactions). Own rows never come down.
- Live Supabase has one household ("home") with only Dito's email.

## Goals / Non-Goals

**Goals:** open sign-up that is private by default in the database, a returning person gets their data back, and a public app can't run up the AI bill.

**Non-Goals:** friends or any cross-account sharing (PR 28), the landing and `/privacy` pages, onboarding steps, email/password or other providers, restoring photos to the phone (they stay on the server and load by URL).

## Decisions

1. **One household per account, made by the server.** `set_household` creates a household for a profile's first insert instead of reading the allowlist. This keeps every RLS helper (`same_household`, `can_read`) as it is, so the privacy rules don't change shape. A household of one simply has no partner. Alternative: drop households now. Rejected: it rewrites every policy and belongs with the friends change.
2. **Drop the allowlist trigger, keep the table.** Dropping the table is a one-way step with nothing to gain yet.
3. **Restore is a pull of own rows, merged by `updated_at`.** Add an `ownRows(table, since)` call to `SyncApi` for each personal table (RLS already allows owner reads). Store a per-table "pulled up to" time in Dexie so later syncs only fetch changes. A row with a pending outbox entry on the phone is not overwritten. Alternative: full download every sync. Rejected: slow on gym signal.
4. **Guest + existing account: the server profile wins.** `adoptAccount()` still moves guest rows (they have fresh UUIDs, so no clashes) but drops the guest profile when the server already has one for this user. This also fixes the duplicate profile a fresh setup + sign-in can make today.
5. **`/login` owns the OAuth round trip.** `redirectTo` becomes `/login`. On return it reads `error`/`error_description` from the URL, maps them to a few fixed messages, clears the URL, and once signed in waits for the first restore before routing (Home if a profile exists, otherwise onboarding). Layout lets `/login` through without a profile, like `/setup`. The Settings account card keeps its button and uses the same flow.
6. **Account delete is an Edge Function.** `delete-account` checks the caller's login, then with the service role deletes their storage objects, rows, household and auth user. The key never leaves the server. The client then runs `forgetAccount()`.
7. **AI caps.** Per person: `AI_DAILY_LIMIT` default goes from 40 to 10. App-wide: a new `ai_calls_total(day, count)` table and `use_ai_call` checks both counters in one statement, with `AI_GLOBAL_DAILY_LIMIT` as an env var. Both numbers go into `docs/LAUNCH.md` as assumed numbers for Dito's sign-off.

## Changes made while building

- Decision 1: a unique index on `profiles.household_id` also makes the database refuse a shared household. Any profiles that already share one are split by the migration.
- Decision 3: each pull looks back 7 days, because `updated_at` is set by a phone that may have been offline. A duplicate saved load per exercise or week plan is cleaned up after a restore.
- Decision 4: the "server profile wins" step runs at the start of every sync, not in `adoptAccount()`. That also repairs phones where someone already went through setup a second time, which would otherwise block sending.
- Decision 5: Layout sends a phone with an account but no data to `/login` instead of `/setup`, so the loop can't come back.
- Decision 6: rows are deleted by a SQL function (`delete_account_rows`, service role only) in one transaction.
- Decision 7: only the Edge Function can count an AI call. If the app could, one person could use up everyone's day. App-wide default: 200.
- The restore needs only the client. Open sign-up, account delete and the AI caps need the migration.

## Risks / Trade-offs

- [Partner features go quiet for new accounts] → Expected and private. Friends will replace them. Dito and his wife sign up as separate accounts.
- [Google consent screen in Testing mode blocks strangers] → Human task to publish it, needs the `/privacy` page from the landing change.
- [Bots creating accounts] → Google-only login and the AI caps limit the damage. Captcha can come later if needed.
- [First restore on slow signal] → Sync runs in the background, and the login screen shows "Getting your stuff" with a skip to Home.

## Migration Plan

1. Migration: drop the `enforce_allowlist` trigger, replace `set_household`, add the global AI counter and update `use_ai_call`. Dito's existing profile keeps the "home" household.
2. Deploy `estimate-food` and `delete-account`, then set env vars.
3. Deploy the client.
Rollback: re-create the trigger. Accounts already made keep their own households, which stays private.

## Open Questions

- The app-wide daily AI cap number. It is set with an env var and signed off in `docs/LAUNCH.md`, so it doesn't change the build.
