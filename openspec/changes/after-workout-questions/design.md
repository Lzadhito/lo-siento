# Design

## Decisions
- **After Finish, not before.** The finish card already has two optional questions. Two more there would stand between the person and "Finish session". On the done screen the workout is already saved, so leaving without answering loses nothing.
- **Taps save by themselves.** No save button. A second tap takes an answer back, including the weight it changed.
- **"Too easy" is not "weak".** A weak muscle gets more work until it is unmarked, whatever the exercise. Too easy is about one exercise, and counts once.
- **Weight only when the reps back it up.** 10 or more reps on every set at the working weight, at least 2 such sets, and a step of at most 15% of the load. A bigger step (5 to 7.5 kg) would land far under 8 reps, so those get a set instead. Everything that holds a weight today still holds it: low energy, sore back, knee mode, pregnancy. A set with 0-1 reps left contradicts "too easy", and moves that aren't back-safe still need reps left answered.
- **One more set otherwise.** It works for bodyweight moves and holds too. It uses the same safe-day check as weak muscles and never stacks with another extra set.
- **Not offered** for an exercise that was stopped for pain or whose weight is going down.
- **Body parts are the existing focus sessions.** Dito chose ready-made sessions over muscle chips for FB-024. Only the four that name a body part are listed.
- **The pick is a preselection.** It is read from the last finished session, so the next finished session clears it. The quick check still changes a pick that doesn't fit the day.

## Risks / Trade-offs
- [The done screen gets longer] → the questions are chips under the recap, and nothing blocks "Back home".
- [Sync fails without the columns] → apply the migration before merging.
