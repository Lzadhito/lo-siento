# Design

- **One pattern per muscle group**, like calves: Swap, saved loads, calibration and "still feels weak" work per pattern.
- **Base exercises carry their own start load and target** (`start_load`, `target` in `ExerciseSchema`), because they are in neither A nor B.
- **Hips, inner thighs and shins count as leg training** (they rest when the knee hurts); the others count as upper body.
- **Arms turns into Legs & glutes on a hurt hand day**, like Upper body.
- **Body icons:** the biceps icon moves to Arms, and Upper body gets the whole torso.

## Risks / Trade-offs
- [Upper body has seven exercises, so it takes longer] → any exercise can be swapped, and the 30-minute version keeps its first three.
