# Proposal

## Why

Side Quest is going public: strangers find it through the landing page, and Dito chose open sign-up (19 Dec). Today only allowlisted emails can sign up, sign-in hides in Settings, a stranger's failed sign-in shows nothing, and signing in on a new phone brings nothing back because sync only sends data up.

## What Changes

- New `/login` screen: one big "Sign in with Google" button and a quiet "Use without an account" link to onboarding. The landing page's "Sign in" button opens it.
- **BREAKING** Open sign-up: any Google account can make an account. The email allowlist no longer gates sign-up.
- Every new account gets its own private space automatically. Nobody shares a household with anyone, not even Dito and his wife (his rule, 19 Dec). Seeing each other moves to friends later (PR 28), not this change.
- Restore: signing in on a phone pulls back your own profile, sessions, sets, food, weight and other personal rows, so a new phone picks up where you left off.
- Sign-in errors (cancelled, network, server) show a short friendly message on `/login` instead of failing silently.
- Delete my account: a Settings button that removes the account and all its rows on the server, then clears the phone.
- AI estimate limits for a public app: about 10 calls a day per person, plus one daily cap for the whole app (Dito's pick in the Landing thread).

## Capabilities

### New Capabilities
- `login-screen`: the `/login` screen, where it routes after sign-in, and how it shows sign-in errors.

### Modified Capabilities
- `household-login`: allowlist sign-up replaced by open sign-up with a private space per account; adds restore of your own data on sign-in and account delete.
- `ai-estimate`: adds the app-wide daily cap next to the per-person limit.

## Impact

- Supabase migration: drop the allowlist trigger, give each new profile its own household, add a global AI counter. Existing rows stay.
- Edge Functions: `estimate-food` checks the global cap; new `delete-account` (service role, server only).
- Client: `src/app/router.tsx` (new route), `src/data/syncRunner.ts` and `src/data/sync.ts` (pull own rows), `src/data/account.ts` (restore merge), Settings account card (delete button).
- Partner features (partner visibility, doubts, machine status, partner push) still work inside a household, but every household now has one person, so they go quiet until friends replace them. Nothing leaks: they only ever reached the same household.
- Human steps: publish the Google OAuth consent screen (out of Testing, needs the `/privacy` page from the landing change), set the cap numbers in `docs/LAUNCH.md`.
- Out of scope: the landing page and `/privacy` (landing change), onboarding steps (onboarding change), friends.
