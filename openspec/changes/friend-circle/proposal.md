# Proposal: Friend circle (F26-F29)

## Why
Gym beginners stay consistent when friends are around them, even friends who do other sports. Today the app can only share a short text after a session (F25) and cheer a household partner (F24). The PRD plans a light, offline "friend circle" (F26-F29, `docs/PRD_LANJUTAN.md`) for after the full feature set. All cp changes are merged, and Dito asked to build the friendship features now. He picked the scope without friend accounts.

## What Changes
- **Friend circle switch** in Settings, off by default. While off, none of the features below show up (no Friends page, no story button, no poke).
- **Story card (F26):** one tap turns a finished session, the week recap, or a reached milestone into a 9:16 image plus a caption, shared through the phone's share sheet (save the image if sharing isn't supported). Works offline. Shows only the person's own training numbers: never body weight, photos, measurements, food, or anything from the partner. The finish screen's Share button (F25) now opens this card instead of sharing plain text; it still appears only when "Share button after a session" is on.
- **Friend circle (F27):** a Friends page lists friends with a display name, an optional @handle, and their sports. Friends become tag suggestions for story card captions. Friends are not app users; they never get notified by the app.
- **Sport "last seen" (F28):** one tap marks that you saw a friend doing their sport (for example on their story). The week recap offers "mark all you saw this week" in one go. This date is a private note: it never appears on a card or caption.
- **Poke card (F29):** pick a friend, get a story card with an inviting line ("Gym this week? Come along") tagging them. Available any time, no waiting period, never mentions how long someone has been away.
- **Guardrails** from `docs/PRD_LANJUTAN.md` become testable rules: partner data never enters cards, captions, tags or the friends list; weight, photos, measurements and food never go on cards; a session counts whether or not it is posted; no shame or time-away wording.
- New owner-only table `friends` (Dexie v4 + Supabase migration). The partner never reads it, even while sharing is on (rule 1). Included in "Download my data".

Scope note: the PRD said F26-F44 wait until the full feature set is done (cp01-cp10, done 16 Dec). The check-in link without an account (F37) and full friend accounts (F42) stay out of this change. The promise and comeback card (F34) stays out too.

"For Dito only" in the PRD guardrails is read as: off by default for every profile, each person turns it on for themselves (CLAUDE.md "built for two, designed for many": no names in code).

## Capabilities

### New Capabilities
- `story-card`: shareable image + caption from a session, week recap or milestone, with privacy guardrails.
- `friend-circle`: on-device friends list with sports, tag suggestions, and private "last seen" marks.
- `poke-card`: inviting story card aimed at one friend.

### Modified Capabilities
- `session-complete`: the Share button shares a story card image instead of plain text.

## Impact
- New: `src/domain/friends/` (caption, tags, last-seen, guardrail filter; pure + tests), `src/features/friends/` (FriendsScreen, FriendForm, StoryCard renderer, PokeSheet, copy).
- Changed: `src/features/session/FinishStep.tsx`, `src/features/progress/` (week recap + milestone entry points), `src/features/profile/SettingsScreen.tsx`, `src/app/router.ts`, avatar menu.
- Data: `src/data/{types,db,sync,export}.ts`, `supabase/migrations/20270103000000_friends.sql`, `supabase/tests/rls.sql`, profile column `friend_circle` (default false).
- Docs: `docs/DATA_MODEL.md`, `docs/PRD_LANJUTAN.md` (mark F26-F29 as built), `docs/LAUNCH.md` (one migration to apply).
- No new dependencies: the card is drawn on a `<canvas>` and shared with the Web Share API (files).
