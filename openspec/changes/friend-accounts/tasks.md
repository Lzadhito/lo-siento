# Tasks

## 1. Domain (tests first)
- [x] 1.1 `src/domain/friends/poke.ts`: one poke per friend per Asia/Jakarta day, line pick; tests around midnight (`friends.test.ts`)
- [x] 1.2 `src/domain/friends/feed.ts`: feed order (time only), 14-day window, friends only, soft time label, line without weights; tests
- [x] 1.3 Poke lines in `supabase/functions/_shared/push.ts` + push copy test; friends copy test with the banned-word guard

## 2. Database
- [x] 2.1 Migration `20270104000000_friends.sql`: `friendships`, `friend_invites`, `pokes`; `profiles.share_with_friends`, `notify_prefs.tell_friends/hear_friends`; RPCs `invite_friend`, `cancel_invite`, `respond_friend`, `unfriend`, `my_friends`, `friend_feed`; claim-invites trigger; new reactions insert policy; poke once-a-day trigger
- [x] 2.2 Server-only `friend_push_targets`, `poke_push_targets`; revoked from anon/authenticated
- [x] 2.3 `supabase/tests/rls.sql`: 32 friend checks (pending sees nothing, sharing off sees nothing, no raw tables, no partner, cheers, pokes, push, invite before joining, silent decline, unfriend); `pnpm test:rls` passes

## 3. Phone data
- [x] 3.1 Dexie v4: drop partner caches; add `pokes`, `friend_list`, `friend_feed`, `friend_invites`; `pullShared` replaces the caches; sync tests
- [x] 3.2 Cheers and pokes through the outbox; poke push announced after sync sends it; component tests
- [x] 3.3 Export includes pokes that involve me, never the friend caches; export tests

## 4. UI
- [x] 4.1 Avatar menu "Friends", `/friends`, `/partner` redirect; not-configured and signed-out states; tests
- [x] 4.2 FriendsScreen: private note, requests, pokes for you, feed with cheers, cheers for you, friends with Poke and two-tap Unfriend, invite form with open invites; component tests
- [x] 4.3 Settings: Friends button, "Friends can see my sessions" (default off) with the server note; notification toggles for friends

## 5. Push
- [x] 5.1 `notify-partner` takes `session_id` (partner + friend targets) or `poke_id`

## 6. Docs and checks
- [x] 6.1 `DATA_MODEL.md`, `ARCHITECTURE.md`, `PRD_LANJUTAN.md`, `SETUP_BACKEND.md`, `LAUNCH.md`
- [x] 6.2 Playwright at 390 px: Friends from the avatar menu, no overflow, `/partner` lands on Friends
- [x] 6.3 `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm e2e`, `pnpm test:rls`

## Workflow follow-up
- Merge after PR 36 (open sign-up), or alone: friends work with the allowlist too. Archive the change after it merges.
