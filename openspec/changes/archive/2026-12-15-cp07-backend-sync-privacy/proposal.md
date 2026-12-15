# Proposal: CP07 Backend, sync and privacy (29-31 Dec, after launch)

**Third party: Supabase. Human: create the Supabase project, two accounts, the privacy conversation with the wife.**

## Why
Two phones need to share some data, and the wife's privacy must be enforced in the database, not the UI. Placed late on purpose so CP01-CP06 never wait on an account.

## What Changes
- Supabase project, migrations for all tables in `DATA_MODEL.md`, public sign-up off, one household.
- **Login is Google only** (Supabase Auth, Google provider). Needs signal the first time; the saved session should then work offline (to verify).
- **Own profile per account.** Created from the Google account with the name and picture prefilled, but the app encourages choosing a separate display name or username that is shown to others, like Discord, so people don't have to use their real name. The Google name and email are never shown to a partner.
- **One local database per account** (`lo-siento:<account id>`), deleted on logout, so two Google accounts on one phone never see each other's data. On first login, the data already on the phone (CP01 profile and rows) is moved into that account's database and linked to the Supabase user (no data loss).
- Sign-up restriction: with Google login, "sign-up off" needs an email allowlist for now; open sign-up is a later decision.
- Early test: Google sign-in redirect inside an installed PWA on iPhone (it may open Safari instead of the app).
- Outbox sender: on open, on foreground, when online; latest `updated_at` wins; soft deletes.
- RLS per the access table; private photo bucket with signed URLs.
- Partner data fetched separately and **removed from Dexie** when visibility is turned off.
- **F24** Partner progress: reactions; per-person switch, default hidden.
- **F11** "I'm unsure": wife flags an exercise, Dito replies with text.
- Tests: account B cannot read A's data while the toggle is off; hidden data is removed from the partner cache.

Decided in design.md: allowlist (email → household), display name is free text, first login moves the local data, sign-out only after everything is sent. Still open: open sign-up later, username rules, offline session after login (check on the phone).

## Capabilities

### New Capabilities
- `sync/outbox-sync`
- `auth/household-login`
- `privacy/partner-visibility`
- `partner/progress-reactions`
- `partner/doubts`

### Modified Capabilities
- `local-store`: outbox entries are now sent; one database per account; partner caches.
- `user-profile`: profile linked to an auth user, prefilled from Google, with a separate display name or username.

## Impact
- `supabase/migrations`, `src/data/sync`, `src/features/partner`.
- Risk: the hardest part lands late. If it slips, cut per the PRD cut list before touching privacy.
