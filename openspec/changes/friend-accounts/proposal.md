# Proposal: Friend accounts (F42, first slice)

## Why
Beginners keep going when friends can see them show up. Today only the household partner can see progress (F24). Dito chose full friend accounts (18 Dec) with a feed, cheers and poke, and no comments or leaderboard for now.

## What Changes
- **Invite a friend by email.** In the new Friends page, a person types a friend's Google email. That email may then sign up (today sign-up is allowlist only, added by hand). The new user gets their own household, never the inviter's. An invite expires after 14 days and can be cancelled. The friend request is accepted from the Friends page on either side; nothing is shared until both accepted.
- **Friends can see my sessions** switch per profile, **off by default** (rule 1). Turning it off hides everything at once, in the database.
- **Friend feed:** finished sessions from friends who share, newest first, last 14 days. Each item shows only the friend's name, the session name, the time, the number of exercises and sets. Never weights, sets detail, pain checks, body data, food, or anything about their household partner. The feed is cached in Dexie for offline reading and emptied when a friend stops sharing or unfriends.
- **Cheers:** the existing emoji cheers (F24) work on friend feed items too. The server rejects a cheer on a session the sender can't see.
- **Poke:** send a friend a poke with an inviting line from a fixed list ("Gym this week? Come along"). At most one poke per friend per day. Never mentions time away. Shows in their Friends page and, if they turned it on, as a push.
- **"Friend is working out" push (FB-008)** extends from partner to friends: opt-in on both sides (tell friends / hear friends), both off by default.
- **Unfriend** any time, either side. It removes access both ways at once.
- **Guardrails:** a friend never sees the partner's data or learns who the partner is; a session counts whether friends see it or not; no ranking, streak or "missed" wording; friends get no comments in this change.
- Actions done offline (cheer, poke, accept) wait in the outbox and send later. Inviting needs a connection (it creates a sign-up permission on the server).

Out of scope: comments, leaderboard, story cards and the device-only friend circle (F26-F29), check-in link without an account (F37).

## Capabilities

### New Capabilities
- `friend-accounts`: invite by email, request/accept, unfriend, share switch.
- `friend-feed`: what friends see, cheers on friend sessions, offline cache.
- `friend-poke`: inviting pokes between friends.

### Modified Capabilities
- `household-login`: an unexpired friend invite also allows sign-up, into a new household of one.
- `push-notifications`: "friend is working out" covers friends, opt-in on both sides.

## Impact
- DB: migration `20270103000000_friends.sql`: `friend_invites` (server-only), `friendships`, `pokes`, `profiles.share_with_friends`, `notify_prefs.tell_friends/hear_friends`, functions `invite_friend`, `respond_friend`, `unfriend`, `friend_feed`, `my_friends`, `friend_push_targets`; changes to `enforce_allowlist`, `set_household`, and the reactions insert policy. RLS tests in `supabase/tests/rls.sql`.
- Edge function `notify-partner` also sends to friend targets.
- App: `src/features/friends/` (FriendsScreen, invite form, requests, feed, poke), `src/data/` (Dexie v4 caches `friend_list`, `friend_feed`, outbox for pokes and responses), `src/domain/friends/` (poke rate limit, feed shaping, copy guard), Settings switches, avatar menu entry.
- Docs: `DATA_MODEL.md`, `ARCHITECTURE.md` (privacy section), `PRD_LANJUTAN.md` (F42 status), `LAUNCH.md` (apply migration, redeploy function), `SETUP_BACKEND.md`.
