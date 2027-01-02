## Why

Dito asked to post to an Instagram story after finishing a session (FB-096, FB-098). The old share button was off by default and shared a line of text, which a story can't use.

## What Changes

- The finish moment and the done screen get "Share to story": a 1080x1920 picture of that session for the phone's share menu, or saved as a file on phones that can't share files. A web app can't open an Instagram story itself.
- The picture, picked by Dito from mockups (2 Jan): "What got better" with up to three medals (muscle that got stronger in kg, new best, new badge), or "Still showing up" with the streak when nothing is new. Both show the avatar, two weeks of days, minutes, moves, sets and sidequest.lzadhito.com. No name, body weight, food or notes.
- A day streak, new (`docs/RULES.md` "Day streak"), as an exception to the no-daily-streaks rule in `CLAUDE.md`.
- The button is always there, so the "Share button after a session" setting and the text share are gone. The `share_button` column stays, unused.

Gym sessions only: walks, sports and classes have no button yet.

## Capabilities

### Modified Capabilities

- `session-complete`: a story picture replaces the opt-in text share.

## Impact

`src/features/progress` (card, button), finish moment, done screen, Settings. No migration.
