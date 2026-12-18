# Design

## Context
- Sign-up is allowlist only (`allowed_emails`, rows added by hand). The household comes from the allowlist via the `set_household` trigger.
- Partner reads go through RLS `can_read(owner)` on raw tables. Partner data is cached in Dexie tables outside the outbox and dropped when sharing stops.
- Reactions insert policy requires `can_read(to_user)`. FB-008 push uses a server-only `partner_push_targets` called by the `notify-partner` Edge Function.

## Goals / Non-Goals
**Goals:** friend access enforced in Postgres; friends never touch raw personal tables; offline reads and offline cheers/pokes.
**Non-Goals:** comments, rankings, story cards, public profiles, friend search by name.

## Decisions
1. **Friends read through security-definer functions, never RLS on raw tables.** `friend_feed()` returns only `(friend_user_id, display_name, session_id, template, finished_at, exercises, sets)` for active friends with `share_with_friends`, last 14 days. `can_read` stays untouched, so a friend can never select `set_logs` etc. Alternative: widen `can_read` to friends. Rejected: it would expose every column of every personal table.
2. **Friendship rows:** `friendships(id, user_a, user_b, requested_by, status pending|active, created_at, updated_at, deleted_at)` with `user_a < user_b` unique. Clients can select rows they're in; writes only via `invite_friend(email)`, `respond_friend(id, accept)`, `unfriend(id)` (security definer). Unfriend soft-deletes so the phone sees the removal at sync.
3. **Invites:** `friend_invites(email, invited_by, friendship_id, expires_at)`, no client policies. `invite_friend(email)`: if a user with that email exists, create a pending friendship; else store the invite and create the friendship when that user's profile is inserted. Same response either way, so it doesn't leak who has an account. Rate limit: 20 open invites per person.
4. **Sign-up:** `enforce_allowlist` also accepts an email with an unexpired invite. `set_household` creates a new household (name = display name) when the email isn't on the allowlist. This keeps every existing `my_household()` feature (gym machines) working for friends.
5. **Reactions:** insert policy becomes `can_read(to_user) or friend_can_see(to_user, session_id)`, where `friend_can_see` checks active friendship + `share_with_friends` + session in the feed window. Partner cheers unchanged.
6. **Pokes:** `pokes(id, from_user, to_user, line_id, day date, created_at)` unique `(from_user, to_user, day)`; insert only to an active friend; select by sender or receiver. Line text lives in app copy (`line_id` only), so no free text ever reaches the server.
7. **Phone side:** Dexie v4 adds `friend_list`, `friend_feed`, `friend_pokes` caches (outside the outbox, replaced on each fetch like partner caches). Pokes, cheers and accept/decline responses go through the outbox; invites call the RPC directly and need a connection (button disabled offline with a short note).
8. **Push:** add `notify_prefs.tell_friends`, `hear_friends` (default false) and server-only `friend_push_targets(sender, session)` plus `poke_push_target(poke)`. The `notify-partner` function sends to both partner and friend targets; a DB webhook on `pokes` insert calls it for pokes.
9. **Pure logic in `src/domain/friends/`:** poke availability (one per friend per day, Asia/Jakarta day), feed shaping/order, relative time label, copy guard (banned words). Tests first.

## Risks / Trade-offs
- [Opening sign-up beyond the allowlist] → only emails a member typed, expiring in 14 days, max 20 open per person; invited users land in their own household with no access to anyone until they accept.
- [Supabase Free limits] → feed is 14 days, fetched on open and after sync, not realtime.
- [Typos in an email invite a stranger] → the stranger still sees nothing until they accept; inviter can cancel.
- [Friend sees a session name hinting at health, e.g. knee mode] → feed uses the plain template name only, never knee mode or swaps.

## Migration Plan
- One migration plus redeploying `notify-partner` and adding the `pokes` webhook (documented in `SETUP_BACKEND.md`, listed in `LAUNCH.md`). Without Supabase keys, the Friends page explains that an account is needed.
- Rollback: everyone turns sharing off; functions can be dropped without touching existing tables.
