# Design

## Decisions
- **Split instead of more full body.** Too few days left always means training every day left. Upper body plus Legs & glutes hold the same exercises as A plus B, sorted so that no muscle works two days in a row. That is also what makes an extra set reasonable.
- **One extra set, main lifts only.** Around 12 sets make up a missed workout, and one more set per lift adds about 10 minutes. More would mean long sessions and soreness for beginners. The numbers are assumptions (`docs/LAUNCH.md`).
- **Computed, not stored.** Everything follows from the finished sessions, the classes and the target, as of the session's start. An open session keeps its plan past midnight.
- **Own pick wins.** The extra sets only go with the recommended session.
- **No "missed" wording** (rule 3). The note counts the days left, never what didn't happen.

## Risks / Trade-offs
- [Changing the weekly target later changes how an old session is read] → the only effect is whether one extra set carries over.
- [`session-focus` changes the same requirement and isn't archived] → archive `session-focus` first.
