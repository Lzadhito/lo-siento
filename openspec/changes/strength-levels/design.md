# Design

All numbers are assumptions until signed off.

- **Score of a set** = kg x (1 + reps / 30), the Epley estimate the app already uses. Reps count too, so the bar moves between two weight increases.
- **Reps count up to 25**, the most the app ever asks for.
- **Level** = 1 at the lighter starting weight in `CONTENT.md` x 10 reps, then one level per 10% more. The base is the same for everyone, so typing the right weight on day one gives the right level at once.
- **Bodyweight starts** use the first weight the app adds: 4 kg dumbbell, 10 kg bar. A move without weight has no level.
- **The second-best set of a workout counts**, so one lucky set or a typo doesn't make a level.
- **One level per muscle, the same number everywhere.** Moves take turns (FB-073), so a level per move would often be missing in the workout, or look like a drop next to a stronger move. A card whose move doesn't hold the level names the one that does, and shows no next weight.
- **The road opens as a sheet over the workout.** Nothing is left, so the rest and the countdown keep running and stay in view.
- **No next weight on days when weights don't go up** (low energy, sore back, resting legs, pregnant). The level still shows.
- **Three ways in:** the row in the workout, the new level on the finish screen, the card on Profile. All open the same road.
- **The group takes the best, not the average.** Moves take turns (FB-073), and an average would drop on days with a newer move. Main moves are squat and leg curl patterns (legs), hinge (glutes), horizontal push (chest), both pulls (back), vertical push (shoulders), curls and extensions (arms). Small side moves start so light that they would jump many levels.
- **Best ever, so a level never drops** after a break or a lighter day. Correcting or deleting a set recalculates it.
- **Stops on the road are weights the person can set**, one step each, for 10 reps of that move. A stop can skip a level when the step is big.
- **Worked out on the phone** from logged sets. Nothing new is stored.
- **"Strength level", not "level" alone:** the profile already has a training level (Just starting, Getting steady, Going strong).

Example, machine chest press (base 10 kg):

| kg x 10 | 10 | 15 | 20 | 22.5 | 25 | 30 | 40 |
|---|---|---|---|---|---|---|---|
| Level | 1 | 5 | 8 | 9 | 10 | 12 | 15 |
