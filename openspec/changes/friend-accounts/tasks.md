# Tasks

## 1. Domain (tests first)
- [ ] 1.1 `src/domain/friends/poke.ts`: one poke per friend per Asia/Jakarta day; tests around midnight
- [ ] 1.2 `src/domain/friends/feed.ts`: shape and order feed items (time only), 14-day window, relative time label; tests
- [ ] 1.3 `src/features/friends/copy.ts` + copy test: poke lines and all friend copy pass the banned-word guard

## 2. Database
- [ ] 2.1 Migration `20270103000000_friends.sql`: tables `friendships`, `friend_invites`, `pokes`; `profiles.share_with_friends`, `notify_prefs.tell_friends/hear_friends` (default false); RPCs `invite_friend`, `cancel_invite`, `respond_friend`, `unfriend`, `my_friends`, `friend_feed`; updated `enforce_allowlist`, `set_household`, reactions insert policy
- [ ] 2.2 Server-only `friend_push_targets`, `poke_push_target`; revoke from anon/authenticated
- [ ] 2.3 `supabase/tests/rls.sql` cases: stranger can't sign up; invited email can; pending friend sees nothing; active friend with sharing off sees nothing; friend can't select raw `workout_sessions`/`set_logs`; feed returns safe columns only; friend can't learn the partner; unfriend cuts access; cheer rejected on invisible session; second poke same day rejected

## 3. Phone data
- [ ] 3.1 Dexie v4 caches `friend_list`, `friend_feed`, `friend_pokes`; fetch + replace in `sync.ts`; drop items of removed friends; tests
- [ ] 3.2 Outbox for pokes, friend cheers and request responses; offline test shows them immediately and sends later
- [ ] 3.3 Export keeps excluding all friend caches; export test

## 4. UI
- [ ] 4.1 Avatar menu "Friends" and route; signed-out state explains an account is needed; test
- [ ] 4.2 FriendsScreen: feed with cheers, friends list with Poke, requests (Accept/Decline), invite form (disabled offline), outgoing "Invited" with Cancel, Unfriend with confirm; component tests
- [ ] 4.3 Settings: "Friends can see my sessions" (default off), "Tell friends" / "Hear friends" under notifications; tests for defaults

## 5. Push
- [ ] 5.1 `notify-partner` sends friend targets and poke pushes; unit test for the target merge; document the `pokes` webhook in `SETUP_BACKEND.md`

## 6. Docs and checks
- [ ] 6.1 Update `DATA_MODEL.md`, `ARCHITECTURE.md`, `PRD_LANJUTAN.md` (F42 first slice), `LAUNCH.md`
- [ ] 6.2 Playwright at 390 px: Friends page signed out and with a mocked feed
- [ ] 6.3 Run `pnpm typecheck`, `pnpm test`, `pnpm build`, e2e; report failures exactly

## Workflow follow-up
- Code goes into PR 28; archive the change after it merges.
