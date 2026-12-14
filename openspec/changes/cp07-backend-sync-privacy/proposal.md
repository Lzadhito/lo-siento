# Proposal: CP07 Backend, sync and privacy (28-30 Dec)

**Third party: Supabase. Human: create the Supabase project, two accounts, the privacy conversation with the wife.**

## Why
Two phones need to share some data, and the wife's privacy must be enforced in the database, not the UI. Placed late on purpose so CP01-CP06 never wait on an account.

## What Changes
- Supabase project, migrations for all tables in `DATA_MODEL.md`, public sign-up off, one household.
- Login; link the existing local profile and its rows to the Supabase user (no data loss).
- Outbox sender: on open, on foreground, when online; latest `updated_at` wins; soft deletes.
- RLS per the access table; private photo bucket with signed URLs.
- Partner data fetched separately and **removed from Dexie** when visibility is turned off.
- **F24** Partner progress: reactions; per-person switch, default hidden.
- **F11** "I'm unsure": wife flags an exercise, Dito replies with text.
- Tests: account B cannot read A's data while the toggle is off; hidden data is removed from the partner cache.

## Capabilities

### New Capabilities
- `sync/outbox-sync`
- `auth/household-login`
- `privacy/partner-visibility`
- `partner/progress-reactions`
- `partner/doubts`

### Modified Capabilities
- `local-store`: outbox entries are now sent.
- `user-profile`: profile linked to an auth user.

## Impact
- `supabase/migrations`, `src/data/sync`, `src/features/partner`.
- Risk: the hardest part lands late. If it slips, cut per the PRD cut list before touching privacy.
