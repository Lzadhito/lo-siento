# Proposal: Profile and settings behind a top-right avatar (FB-011)

## Why
Five bottom tabs is crowded at 360 px, and Profile and Settings are visited rarely. Moving both into one page opened from an avatar keeps the dock for the three daily screens.

## What Changes
- Bottom navigation has three tabs: Home, Food, Progress.
- A round avatar with the person's first initial sits at the top right of every screen (except during a session, which keeps its own step count there). Tapping it opens `/profile`.
- `/profile` holds the profile form, permanent swaps, and a "Settings" section (account and sync, Partner link, share-with-partner toggle, share-button toggle). Nothing is removed.
- `/settings` still opens the same page, so old links and the Google sign-in return address keep working. Sign-in now returns to `/profile`.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `app-shell`: navigation is three tabs plus the avatar.
- `partner-visibility`, `session-complete`: "Settings" is now the settings section of the profile page.

## Impact
- `src/app/Layout.tsx`, `src/app/router.ts`, `src/features/profile/ProfileScreen.tsx`, new `src/features/profile/SettingsSection.tsx` (was `src/app/screens/Settings.tsx`), `src/data/syncRunner.ts`.
- Unit and e2e tests updated; the 360/390/430 px no-sideways-scroll test now covers Home, Food, Progress and the profile page.
