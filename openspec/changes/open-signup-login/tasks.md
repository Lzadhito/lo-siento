# Tasks

## 1. Database

- [x] 1.1 Migration: drop the `enforce_allowlist` trigger and make `set_household` create a new household on first profile insert (update keeps the old one); verify with a SQL test that two new users get different households and a client-sent `household_id` is ignored
- [x] 1.2 Migration: add `ai_calls_total` and make `use_ai_call` enforce both the per-person and the app-wide limit; verify with a SQL test that the call fails once either limit is hit
- [x] 1.3 Update `docs/DATA_MODEL.md` (household per account, global AI counter) and verify it matches the migration

## 2. Edge Functions

- [x] 2.1 `estimate-food`: pass `AI_GLOBAL_DAILY_LIMIT`, default `AI_DAILY_LIMIT` to 10, answer 429 for both limits; verify with the function's tests
- [x] 2.2 New `delete-account` function: login check, then delete storage, rows, household and auth user with the service role; verify with a test that another user's rows are untouched
- [x] 2.3 Add both cap numbers to `docs/LAUNCH.md` as assumed numbers for sign-off; verify the rows are there

## 3. Restore own data

- [x] 3.1 Write tests first for a pure merge function in `src/domain/` (newer `updated_at` wins, pending outbox rows are kept, soft deletes apply), then implement it; verify the tests pass
- [x] 3.2 Add own-row pulls to `SyncApi` with a per-table "pulled up to" time in Dexie, and call it from `syncNow()`; verify with a sync test that an empty phone gets the server rows
- [x] 3.3 `adoptAccount()`: drop the guest profile when the server already has one for this user, keep the guest's other rows; verify with an account test

## 4. Login screen

- [x] 4.1 Add the `/login` route, let Layout show it without a profile, and build the screen from daisyUI parts (Google button, "Use without an account"); verify with an App test at 390 px
- [x] 4.2 Point `signIn()` at `/login`, read and clear OAuth errors from the URL, show fixed friendly messages (cancelled, offline, other); verify with tests for each message
- [x] 4.3 After sign-in, wait for the first restore, then go to Home or onboarding; verify both paths with tests
- [x] 4.4 Update `household-login` copy in the Settings account card (no partner wording for new users); verify the card test

## 5. Delete account

- [x] 5.1 Add "Delete my account" with a confirm step to Settings, call `delete-account`, then `forgetAccount()`; verify with a test using a fake API

## 6. Integration

- [ ] 6.1 Human: publish the Google OAuth consent screen (needs `/privacy` from the landing change); verify a non-test Google account can sign in on the live site
- [x] 6.2 Playwright at 390 px: guest uses the app, signs in, data stays; second browser signs in to the same account and sees the same data
- [x] 6.3 Run `typecheck`, `test`, `build` and report the results exactly
