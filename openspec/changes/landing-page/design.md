# Design

## Context

`Layout.tsx` sends every visitor with no profile to `/setup` and hides the dock and avatar there. The manifest `start_url` and `scope` are `/`. The service worker precaches the app's own files, and Cloudflare serves the SPA for every path. Sign-in lives in Settings today; the `open-signup-login` change adds `/login`.

## Goals / Non-Goals

**Goals:**
- One front door for strangers that never gets in the way of people who already use the app.
- Keep it inside the existing SPA so it is offline, themed and tested like every other screen.

**Non-Goals:**
- No desktop layout, no SEO work beyond a title and description, no analytics or tracking.
- No marketing site, blog or separate hosting.

## Decisions

**1. Landing at `/welcome`, keep Home at `/`.**
The gate in `Layout` redirects no-profile browser visitors to `/welcome` instead of `/setup`. Alternative considered: landing at `/` and moving Home and `start_url` to `/app`. Rejected because it rewrites every internal link, every installed home-screen shortcut and push notification target, for no gain the redirect doesn't already give.

**2. "Installed" = standalone display mode.**
A small helper `isInstalled()` checks `matchMedia("(display-mode: standalone)")` and iOS `navigator.standalone`. Installed app with no profile goes to `/setup` as today. This keeps the spec testable in Playwright by emulating display mode.

**3. Public route list in one place.**
`PUBLIC_PATHS = ["/welcome", "/privacy", "/login"]`. The gate never redirects away from these, with or without a profile, and hides dock and avatar on them. `/login` is listed here so the two changes merge cleanly in either order.

**4. Built from daisyUI parts.**
`hero` for the top, `card` for the four feature blocks, `steps` or a `list` for install help, `alert` for the safety note, `footer` for links. Theme is whatever the phone has (Arcade default). No new fonts or icons beyond what the app bundles.

**5. Real screenshots, stored locally.**
Two or three existing screenshots (Home calendar, session card, food) exported small (WebP, under 80 KB each) into `public/media/landing/` so they precache and work offline. No stock photos.

**6. Install button via `beforeinstallprompt`.**
Capture the event app-wide (it can fire before the landing mounts), show "Install" only while it is held, call `prompt()` on tap. iPhone gets written steps instead, since Safari has no prompt.

**7. Privacy text as content.**
The privacy page text lives in `src/content/privacy.ts` (rule 6: content in `src/content/`). Written plainly from what the code actually does: Dexie on the phone, Supabase in eu-west-1, AI estimate sends only the food text, friends see only what is shared, sign-out wipes the phone copy. It is marked as draft until Dito signs it off in `docs/LAUNCH.md`.

## Risks / Trade-offs

- [A returning user clears site data and opens the browser link] → They see the landing again; "Sign in" or "Get started" gets them back. Acceptable.
- [Android Chrome opens a shortcut in a browser tab, not standalone] → They'd see the landing once; with a profile they never do. Acceptable.
- [Privacy text drifts from what the code does] → Add to the launch checklist and to the open-signup-login review.
- [Screenshots go stale after UI changes] → Cheap to re-export; named by screen.

## Migration Plan

No data change. Ship as one PR; rollback is reverting it. Existing installs are unaffected because they already have a profile and run in standalone mode.
