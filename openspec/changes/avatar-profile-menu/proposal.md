# Proposal: Profile and Settings behind a top-right avatar menu (FB-011)

## Why
Five bottom tabs is crowded at 360 px, and Profile and Settings are visited rarely. Moving both behind an avatar keeps the dock for the three daily screens.

## What Changes
- Bottom navigation has three tabs: Home, Food, Progress.
- A round avatar with the person's first initial sits at the top right of every screen (except setup and a session, which keeps its own step count there).
- Tapping the avatar opens a small menu with two options: **Profile** (`/profile`) and **Settings** (`/settings`). Picking one, or tapping outside, closes it.
- Both pages keep everything they had before. Nothing is removed.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `app-shell`: navigation is three tabs plus the avatar menu.

## Impact
- `src/app/Layout.tsx`, new `src/app/AvatarMenu.tsx`, `src/features/profile/SettingsScreen.tsx` (was `src/app/screens/Settings.tsx`), `src/app/router.ts`.
- Unit and e2e tests updated; the 360/390/430 px no-sideways-scroll test now covers Home, Food, Progress, Profile, Settings and the open menu.
