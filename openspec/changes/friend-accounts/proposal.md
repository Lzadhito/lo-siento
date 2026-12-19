# Proposal: Friend accounts (F42, first slice)

## Why
Beginners keep going when friends can see them show up. Today only the household partner can see progress (F24). Dito chose full friend accounts (18 Dec) with a feed, cheers and poke, and no comments or leaderboard for now. On 19 Dec he added: nobody shares a household, not even him and his wife; the social model is a friends circle like Hevy, and every account is private. So the partner features move onto friends. Open sign-up itself is the login change (PR 36).

## What Changes
- **Invite a friend by email.** In the new Friends page (avatar menu), a person types a friend's Google email. If that person has an account, they see a request; if not, they see it when they join. The answer is the same either way, so invites can't be used to look people up. An invite expires after 14 days and can be cancelled. Nothing is shared until the invited person accepts.
- **Friends can see my sessions** switch per profile, **off by default** (rule 1). Turning it off hides everything at once, in the database.
- **Friend feed:** finished sessions from friends who share, newest first, last 14 days. Each item shows only the friend's name, the session name, the time, the number of exercises and sets. Never weights, sets detail, pain checks, body data, food, or anything about their household partner. The feed is cached in Dexie for offline reading and emptied when a friend stops sharing or unfriends.
- **Cheers:** the existing emoji cheers (F24) work on friend feed items too. The server rejects a cheer on a session the sender can't see.
- **Poke:** send a friend a poke with an inviting line from a fixed list ("Gym this week? Come along"). At most one poke per friend per day. Never mentions time away. Shows in their Friends page and, if they turned it on, as a push.
- **"Friend is working out" push (FB-008)** extends from partner to friends: opt-in on both sides (tell friends / hear friends), both off by default.
- **Unfriend** any time, either side. It removes access both ways at once.
- **Guardrails:** a friend never sees the partner's data or learns who the partner is; a session counts whether friends see it or not; no ranking, streak or "missed" wording; friends get no comments in this change.
- Cheers and pokes work offline (outbox). Invite, accept, decline, unfriend and cancel change who can see what, so they need a connection and go straight to the server.
- **Partner features move to friends:** the Partner page becomes Friends (`/partner` redirects), the share switch becomes "Friends can see my sessions", and the partner push toggles become friend toggles. Partner caches are dropped from the phone. Doubt replies are not moved: asking ("I'm unsure") was already removed from the session in FB-014.

Out of scope: comments, leaderboard, story cards and the device-only friend circle (F26-F29), check-in link without an account (F37).

## Capabilities

### New Capabilities
- `friend-accounts`: invite by email, request/accept, unfriend, share switch.
- `friend-feed`: what friends see, cheers on friend sessions, offline cache.
- `friend-poke`: inviting pokes between friends.

### Modified Capabilities
- `progress-reactions`: cheers move from the partner screen to the friend feed.
- `partner-visibility`: the server-limit note sits by the friends switch; the partner cache requirement goes.
- `push-notifications`: "friend is working out" covers friends, opt-in on both sides.

## Impact
- DB: migration `20270104000000_friends.sql`: `friendships`, `friend_invites` (inviter-only), `pokes`, `profiles.share_with_friends`, `notify_prefs.tell_friends/hear_friends`, functions `invite_friend`, `respond_friend`, `unfriend`, `cancel_invite`, `my_friends`, `friend_feed`, `friend_push_targets`, `poke_push_targets`; new reactions insert policy. Sign-up is untouched (PR 36). RLS tests in `supabase/tests/rls.sql`.
- Edge function `notify-partner` also sends to friend targets.
- App: `src/features/friends/` (FriendsScreen, ShareToggle, actions, copy), `src/data/` (Dexie v4: `pokes` table, caches `friend_list`, `friend_feed`, `friend_invites`; partner caches dropped), `src/domain/friends/` (poke once a day, feed shaping), Settings, avatar menu, notification toggles. `src/features/partner/PartnerScreen.tsx` and its ShareToggle removed.
- Docs: `DATA_MODEL.md`, `ARCHITECTURE.md` (privacy section), `PRD_LANJUTAN.md` (F42 status), `LAUNCH.md` (apply migration, redeploy function), `SETUP_BACKEND.md`.
