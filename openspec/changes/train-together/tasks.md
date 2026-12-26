# Tasks

## 1. Friends tab and high fives (first PR)
- [x] 1.1 Friends tab with its dot, page order, avatar menu without Friends, names keep their link to the friend's profile (PR 75); e2e at 360 px
- [x] 1.2 Tests, then pure functions: feed kinds, the one Home card, high five state (sent, waiting, both hands)
- [x] 1.3 Migration (numbered `20270110000000` or later, after PRs 75 and 77) with RLS tests: classes and walks in `friend_moves()`, the second sharing consent, the hand back; not applied to live
- [x] 1.4 Home card, named cheers, clap animation (still with reduced motion)
- [x] 1.5 Notification for a high five, at most two friend notifications a day
- [x] 1.6 e2e at 360 px with two accounts, and offline

## 2. Moving today? (second PR)
- [ ] 2.1 Tests, then pure functions: one question a day, answers, expiry, Together day
- [ ] 2.2 Migration with RLS tests: kind and answer on `pokes`, Together days; not applied to live
- [ ] 2.3 Question and answers on Home and Friends; Together moment in the shared reward dialog
- [ ] 2.4 e2e at 360 px with two accounts, and offline

## 3. Crew path (third PR, after `small-wins` and after checking step 1 is used)
- [ ] 3.1 Tests, then pure functions: steps per week, path length, joining and leaving, the Together step
- [ ] 3.2 Migration with RLS tests: crews, members, paths, votes; earlier steps have no owner; not applied to live
- [ ] 3.3 Make and join a crew, shared path, treat vote
- [ ] 3.4 e2e at 360 px with three accounts, and offline

## 4. In every PR
- [ ] 4.1 RULES.md, DATA_MODEL.md, ARCHITECTURE.md, LAUNCH.md sign-off lines, FEEDBACK.md FB-049
- [ ] 4.2 Copy test bans judging words, time away, counts per person and comparisons
- [ ] 4.3 Run typecheck, test, build and e2e
