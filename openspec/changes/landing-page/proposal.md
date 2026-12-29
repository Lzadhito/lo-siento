# Proposal

## Why
A stranger who opened the link was dropped straight into setup, with no idea what the app is. The owner asked for a page that promotes Side Quest, with a lzadhito trademark footer (29 Dec). The selling points are leveling and friendship.

## What Changes
- A public landing page at `/welcome`: strength levels, the friends feed, a poke, training together, the race, crowns, how to keep the app on the phone, a safety note, and a footer with the lzadhito™ mark.
- Two ways in: "Start your quest" (to `/setup`) and "Have an account? Sign in" (to `/login`).
- Someone new in a browser opens on `/welcome` instead of `/setup`. The app opened from the home screen, and anyone with a profile, never get sent there.
- Shared links show a title, a line and a picture.

Food is left out on purpose (owner, 29 Dec).

## Out of scope
- A privacy page: its wording needs the owner first.
- Desktop layout, analytics, a separate marketing site.

## Capabilities
### New Capabilities
- `landing-page`: the front door for new visitors, and who sees it.

## Impact
- New `src/features/landing/`, the gate and its tests, one route, `index.html`, `public/share.jpg`. No database, sync or server change. No new dependencies.
- It shows the feed, poke, invites and race, so it goes live only once they are (FB-083).
