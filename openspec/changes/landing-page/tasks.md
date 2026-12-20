# Tasks

## 1. Routing gate

- [ ] 1.1 Write tests first for a pure `firstOpenTarget({ hasProfile, installed, path })` in `src/domain/` (no profile + browser -> `/welcome`; no profile + installed -> `/setup`; public paths never redirect; profile -> no redirect), then implement it
- [ ] 1.2 Add `isInstalled()` helper (standalone display mode, iOS `navigator.standalone`)
- [ ] 1.3 Use `firstOpenTarget` and `PUBLIC_PATHS` in `src/app/Layout.tsx`; hide dock and avatar on public pages
- [ ] 1.4 Add `/welcome` and `/privacy` routes in `src/app/router.tsx`

## 2. Landing page

- [ ] 2.1 Build `src/features/landing/LandingScreen.tsx` from daisyUI hero, cards, list, alert and footer: pitch, four feature blocks, safety note, "Get started" (to `/setup`) and "Sign in" (to `/login`)
- [ ] 2.2 Capture `beforeinstallprompt` app-wide; show "Install" while held; show iPhone Share steps on iOS Safari
- [ ] 2.3 Export two or three current screenshots as small WebP files into `public/media/landing/` and make sure they are precached
- [ ] 2.4 Unit tests: buttons go to the right routes, Install button only when a prompt is held

## 3. Privacy page

- [ ] 3.1 Write privacy text in `src/content/privacy.ts` from what the code actually does (phone storage, Supabase region, AI estimate input, friend sharing, sign-out and account delete)
- [ ] 3.2 Build `src/features/landing/PrivacyScreen.tsx` and link it from the landing footer and Settings
- [ ] 3.3 Add "Dito signs off privacy text" to `docs/LAUNCH.md`

## 4. Checks

- [ ] 4.1 Playwright: new browser visitor lands on `/welcome`; emulated standalone with no profile lands on `/setup`; user with a profile lands on Home; `/welcome` offline reload works; no sideways scroll at 360, 390, 430 px
- [ ] 4.2 Screenshots of landing and privacy (light and dark) into the project files for Dito
- [ ] 4.3 Run typecheck, test, build
