# Tasks

## 1. Domain (tests first)
- [ ] 1.1 `src/domain/friends/handle.ts`: `normalizeHandle`, `tagFor(friend)`; unit tests for "@Rina.Runs " → "rina.runs" and no-handle names
- [ ] 1.2 `src/domain/friends/lastSeen.ts`: `lastSeenLabel(date, today)`; tests for this week, last week, older month, null, and that no label contains a number of days
- [ ] 1.3 `src/domain/friends/card.ts`: `buildCard(kind, facts)` for session, week, milestone and poke, plus `defaultCaption`; tests prove the input type has no weight/food/partner fields and captions omit kg unless `showLoads`
- [ ] 1.4 `src/domain/friends/suggest.ts`: tag suggestions filtered by typed text; tests

## 2. Data
- [ ] 2.1 Add `friends` type, Dexie v4 table, outbox sync, and `profiles.friend_circle`; `src/data/*.test.ts` covers write offline → outbox entry
- [ ] 2.2 Include `friends` in "Download my data"; export test shows friends of another profile are excluded
- [ ] 2.3 Migration `20270103000000_friends.sql` (table, owner-only RLS, profile column) and `supabase/tests/rls.sql` cases: owner reads, partner with sharing on reads nothing

## 3. Story card UI
- [ ] 3.1 Canvas renderer (1080x1920) + `shareCard` (share files, else download + copy caption); component test with mocked `navigator.share`/`canShare`
- [ ] 3.2 StoryCard sheet: preview, editable caption, tag field (when Friend circle on), "Show weights" toggle default off; test that default caption has no kg
- [ ] 3.3 Finish screen Share opens the sheet (session-complete delta); week recap and reached milestone get a card button only when Friend circle is on; tests for both switches off → no button
- [ ] 3.4 Partner-data guard test: with partner caches filled, week card counts only own sessions and never names the partner

## 4. Friends and poke
- [ ] 4.1 Settings switch "Friend circle" (default off) and avatar menu "Friends" entry + route; test default off hides the entry
- [ ] 4.2 FriendsScreen: list, add/edit/remove with daisyUI form, sports chips + free text, "Saw them at it" one tap, soft last-seen label; works offline (test)
- [ ] 4.3 Week recap "Saw anyone at it this week?" multi-pick marks last seen for several friends; test
- [ ] 4.4 Poke action opens a poke card with a rotating inviting line and the tag; copy test scans all poke lines and captions for banned words

## 5. Docs and checks
- [ ] 5.1 Update `docs/DATA_MODEL.md`, `docs/PRD_LANJUTAN.md` (F26-F29 built), `docs/LAUNCH.md` (apply friends migration)
- [ ] 5.2 Playwright at 390 px offline: turn Friend circle on, add a friend, poke, see the card preview
- [ ] 5.3 Run `pnpm typecheck`, `pnpm test`, `pnpm build`, e2e; report failures exactly

## Workflow follow-up
- Open one combined PR; archive the change after it merges.
