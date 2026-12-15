# Design

## Context
Everything so far lives in Dexie with an outbox that nothing reads. `profiles.user_id` is null. Partner features need a server, and privacy must be enforced there (CLAUDE.md rule 1).

## Goals / Non-Goals
**Goals:** migrations for every table with RLS per DATA_MODEL; RLS tests that run without a Supabase account; outbox sender; Google login with an allowlist; one local database per account with a lossless first-login move; partner cache removed when hidden; reactions; "I'm unsure" with replies.
**Non-Goals:** creating the Supabase project, Google OAuth client and Netlify site (Dito, see `docs/SETUP_BACKEND.md`); photo upload UI (bucket and policies only); on-device encryption; open sign-up.

## Decisions
1. **RLS helpers are `security definer` SQL functions:** `my_household()`, `same_household(uid)`, `can_read(owner)`, and `household_members()` (name + share flag only). Personal tables: select `can_read(user_id)`, insert/update owner only, no DELETE grant (soft delete).
2. **Profiles are owner-only rows.** The partner never reads a profile row (weight, birth year); names come from `household_members()`.
3. **Household from the allowlist.** `allowed_emails(email, household_id)` is filled by hand. A trigger on `auth.users` rejects other emails (sign-up off). A trigger on `profiles` sets `household_id` from the allowlist and never lets a client change it or `user_id`.
4. **Latest `updated_at` wins** via a `keep_latest` trigger on every table: an older write arriving late is dropped.
5. **Doubts:** sending one is a deliberate share; the household partner may update only `reply`/`replied_at` (trigger).
6. **Reactions:** insert only when `can_read(to_user)` and the session belongs to `to_user`.
7. **Tests without an account:** `scripts/test-rls.sh` starts a throwaway Postgres, loads a small Supabase shim (`auth.uid()` from `request.jwt.claims`, `anon`/`authenticated` roles), applies the migrations and runs `supabase/tests/rls.sql` (21 checks, including: B can't read A while the toggle is off, can after, can't again after it's off; other household never; anon nothing).
8. **Sync (client):** `SyncApi` interface (Supabase wrapper in `src/data/supabase.ts`, fake in tests). Push: outbox collapsed to the latest change per row, profiles first, one upsert per table, entries removed only on success. Pull: household members, partner sessions only while shared (else deleted from the cache at once), partner doubts, household machines (newer wins, server id adopted), replies to my doubts, cheers to me. Runs on open, on foreground and on `online`; no Background Sync (iOS).
9. **Local mapping:** local personal rows keep `profile_id`; the server stores `user_id`. Machines get the household id on push and wait locally until it's known.
10. **One database per account:** `lo-siento:<user id>`, chosen at start from `localStorage`. First login moves the pre-login database into it and links the profile; sign-out deletes the account's database, but only after sync has sent everything (or the person confirms).
11. **No Supabase settings → no client.** The app stays fully local and makes no network calls (the offline e2e still checks this).
12. **Partner caches** are separate Dexie tables (`partner_members`, `partner_sessions`, `partner_doubts`, version 2), never written through the outbox.

## Risks / Trade-offs
- Google redirect inside an installed iPhone PWA may open Safari → test early on the phone (in the setup doc).
- Offline session after first login relies on Supabase's persisted session → verify on the phone.
- The project owner can read everything (RLS doesn't restrict the service role) → explained in Settings next to the toggle.
- Two phones writing the same machine get different ids until the first pull → pull adopts the server id.

## Open Questions
- Allowlist vs open sign-up (allowlist for now).
- Username rules (display name is free text, Google name is never shown to the partner).
