# Proposal

## Why

Dito chose to open Side Quest to the public: anyone who finds the link can sign up and join a Hevy-like friends circle. Today the link has no front door. A visitor with no profile is dropped straight into setup with no idea what the app is, how to install it, or what happens to their data. Strangers need a short pitch, a way to install, a privacy page, and two clear ways in.

## What Changes

- New public landing page at `/welcome`: what the app is, what it does (training, food, consistency without judgment, friends), how to install it on Android and iPhone, a safety note, and two buttons: **Get started** (to onboarding at `/setup`) and **Sign in** (to `/login`, built by the `open-signup-login` change).
- New public privacy page at `/privacy`, linked from the landing page and from Settings, in plain short English. Its wording is reviewed by Dito before launch.
- First-open routing changes: a browser visitor with no profile on this phone lands on `/welcome` instead of `/setup`. The installed app (standalone display) keeps going straight to setup or Home, so people who installed it never see the pitch. Anyone who already has a profile never sees it either.
- The landing and privacy pages are part of the app shell: they work offline after one visit, load no third-party files, and follow the mobile-only, one-handed layout and the current theme.

Out of scope here (owned by other changes): the login screen, open sign-up, AI limits, account delete and Google consent publishing (`open-signup-login`); the setup steps themselves (onboarding change); the friends circle (`friend-accounts`, PR 28).

## Capabilities

### New Capabilities
- `landing-page`: the public front door for visitors: pitch, install help, entry buttons, privacy page, and when it is shown or skipped.

### Modified Capabilities
- None. The `onboarding-flow` change modifies the user-profile first-run requirement so public pages stay reachable without a profile; this change relies on that and keeps its own routing rules in `landing-page`.

## Impact

- Code: `src/app/Layout.tsx` (first-open redirect), `src/app/router.tsx` (two routes), new `src/features/landing/` (LandingScreen, PrivacyScreen), a small display-mode helper, Settings gets a privacy link.
- Assets: a few existing app screenshots, optimized, under `public/media/landing/`.
- No database, sync, or server change. No new dependencies.
- The host (`wrangler.jsonc`) already serves the SPA for any path, so `/welcome` and `/privacy` need no hosting change.
