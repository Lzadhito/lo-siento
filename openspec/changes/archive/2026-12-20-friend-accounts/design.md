# Design

## Context
- Sign-up moves to open sign-up with one private household per account in the login change (PR 36). This change doesn't touch sign-up; it works with either.
- Partner reads go through RLS `can_read(owner)` on raw tables. Partner data is cached in Dexie tables outside the outbox and dropped when sharing stops.
- Reactions insert policy requires `can_read(to_user)`. FB-008 push uses a server-only `partner_push_targets` called by the `notify-partner` Edge Function.

## Goals / Non-Goals
**Goals:** friend access enforced in Postgres; friends never touch raw personal tables; offline reads and offline cheers/pokes.
**Non-Goals:** comments, rankings, story cards, public profiles, friend search by name.

## Decisions
1. **Friends read through security-definer functions, never RLS on raw tables.** `friend_feed()` returns only `(friend_user_id, display_name, session_id, template, finished_at, exercises, sets)` for active friends with `share_with_friends`, last 14 days. `can_read` stays untouched, so a friend can never select `set_logs` etc. Alternative: widen `can_read` to friends. Rejected: it would expose every column of every personal table.
2. **Friendship rows:** `friendships(id, user_a, user_b, requested_by, status pending|active, created_at, updated_at, deleted_at)` with `user_a < user_b` unique. Clients can select rows they're in; writes only via `invite_friend(email)`, `respond_friend(id, accept)`, `unfriend(id)` (security definer). Unfriend soft-deletes so the phone sees the removal at sync.
3. **Invites:** `friend_invites(invited_by, email, expires_at)`, readable only by the inviter. `invite_friend(email)`: if a user with that email has a profile, create a pending friendship; otherwise a trigger on profile insert creates it when they join. `my_friends()` never lists requests I sent, so the answer is the same either way and doesn't leak who has an account. Rate limit: 20 open invites per person.
4. **No household for friends:** friend reads never use `household_id`, so they work with one household per account (PR 36). Partner rules stay in the schema but the app no longer has a switch for them.
5. **Reactions:** insert policy becomes `can_read(to_user) or friend_can_see(to_user, session_id)`, where `friend_can_see` checks active friendship + `share_with_friends` + session in the feed window. Partner cheers unchanged.
6. **Pokes:** `pokes(id, from_user, to_user, line_id, day date, created_at)` unique `(from_user, to_user, day)`; insert only to an active friend; select by sender or receiver. Line text lives in app copy (`line_id` only), so no free text ever reaches the server.
7. **Phone side:** Dexie v4 drops the partner caches and adds `friend_list`, `friend_feed`, `friend_invites` (replaced on each fetch) plus a synced `pokes` table. Pokes and cheers go through the outbox. Invite, accept, decline, unfriend and cancel call the server directly and need a connection (short note when offline), then sync refreshes the caches. A second poke the same day from another phone is dropped by a trigger, so it can't block the outbox.
8. **Push:** add `notify_prefs.tell_friends`, `hear_friends` (default false) and server-only `friend_push_targets(sender, session)` plus `poke_push_targets(sender, poke)`. The `notify-partner` function takes `session_id` (partner + friend targets) or `poke_id`. The app calls it with `poke_id` right after sync sends a poke, so no DB webhook is needed.
9. **Pure logic in `src/domain/friends/`:** poke availability (one per friend per Asia/Jakarta day), line pick, feed shaping/order, relative time label. Poke lines live in `supabase/functions/_shared/push.ts` so the push and the app use the same list; copy tests guard banned words.

## Risks / Trade-offs
- [Supabase Free limits] → feed is 14 days, fetched on open and after sync, not realtime.
- [Typos in an email invite a stranger] → the stranger still sees nothing until they accept; inviter can cancel.
- [Friend sees a session name hinting at health, e.g. knee mode] → feed uses the plain template name only, never knee mode or swaps.

## Migration Plan
- One migration plus redeploying `notify-partner` (listed in `LAUNCH.md`). Without Supabase keys, the Friends page explains that an account is needed.
- Rollback: everyone turns sharing off; functions can be dropped without touching existing tables.
