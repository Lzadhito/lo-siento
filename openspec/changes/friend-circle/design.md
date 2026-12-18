# Design

## Context
- F24 partner progress and F25 finish screen exist. F25 shares plain text through `navigator.share` when `profiles.share_button` is on.
- Personal tables live in Dexie and sync through the outbox; RLS makes them owner only unless a sharing rule says otherwise (`docs/DATA_MODEL.md`). Partner data sits in separate caches (`partner_sessions`, `partner_members`, `partner_doubts`) that never go through the outbox.
- "Download my data" exports the person's own live rows from every personal table.

## Goals / Non-Goals
**Goals:** everything works offline; no new dependency; guardrails are enforced in code paths that tests can hit, not only in copy.
**Non-Goals:** friend accounts, in-app feed, notifications to friends, check-in links (F37, F42); posting directly to Instagram (only the system share sheet); F34 promise/comeback.

## Decisions
1. **Card built from an allow-listed input type.** `src/domain/friends/card.ts` exposes `buildCard(kind, facts)` where `facts` is a narrow type (`{ title, exercises?, sets?, week?, totalSessions?, milestone?, loads? }`). There is no field for weight, food or partner data, so the renderer cannot draw them. Callers read only the owner's own rows (filtered by `profile_id`), never the partner caches. Alternative: render a screenshot of the finish screen (html-to-image). Rejected: adds a dependency and would capture whatever the screen shows.
2. **Canvas renderer, 1080x1920 PNG.** Drawn with the 2D canvas API using theme colors and the app font; output `Blob` → `File`. Share with `navigator.share({ files, text })` when `navigator.canShare({ files })` is true; else download via an object URL and copy the caption with the Clipboard API. A preview `<img>` shows the card before sharing.
3. **Friends table** `friends(id, profile_id, name, handle, sports text[], last_seen date null, updated_at, deleted_at)`, Dexie v4 index `${personal}`. Synced through the outbox like other personal tables so the list survives a phone change. RLS: owner read/write only; no partner policy. Alternative: device-only. Rejected because a lost phone would lose the list, and export already covers personal tables.
4. **Switch on the profile:** `profiles.friend_circle boolean default false`, edited in Settings next to the share button switch. Gates the Friends menu entry, week-recap and milestone card buttons, tags, and poke.
5. **Last seen wording is pure:** `lastSeenLabel(date, today)` returns "seen this week", "seen last week", "seen in <Month>" or nothing. No day counts. Poke and card builders never receive `last_seen`.
6. **Poke lines are a fixed list** in `src/features/friends/copy.ts`, picked by rotating index (not random, so tests are stable). A unit test scans every caption and poke line for banned words ("lazy", "skip", "missing", "excuse", "days", "weeks ago", "failed", "debt", "streak").
7. **Handles:** `normalizeHandle` trims, drops a leading "@", lower-cases, allows `[a-z0-9._]`, max 30 chars. Tags without a handle use the display name without "@".
8. **Sports list:** Gym, Running, Cycling, Swimming, Badminton, Padel, Futsal, Yoga, Climbing, plus free text. This is a label list, not exercise content, so rule 5 (CONTENT.md exercises) doesn't apply.

## Risks / Trade-offs
- [iOS Safari share of files only works from a user tap] → build the file before the tap (on preview) and call share directly in the click handler.
- [Canvas font not loaded yet] → await `document.fonts.ready` before drawing.
- [Friend names are other people's personal data] → owner-only RLS, never in cards unless tagged by the person, included in export, deleted rows purged like other tables.
- [Showing kg could feel like comparison] → "Show weights" off by default per card.

## Migration Plan
- Add `supabase/migrations/20270103000000_friends.sql` (table, RLS, profile column). Dito applies it when deploying (added to `docs/LAUNCH.md`). The app works fully local without it.
- Rollback: turn the switch off; the table can stay.
