# Design

- **A and B stay as the frame.** They keep push, pull, legs and hips balanced, and `workout_sessions.template` keeps its meaning. Only the move in each slot changes.
- **Turns come from history, not from a counter.** Whatever was done in any finished session counts, so a Chest day also moves the chest slot on, and nothing new is stored or synced.
- **Two or three moves per slot.** Weights grow per exercise, so each move has to come back often enough.
- **Read as of the session's start.** Sets, swaps, machines marked absent and the session's own knee answer don't change an open session.
