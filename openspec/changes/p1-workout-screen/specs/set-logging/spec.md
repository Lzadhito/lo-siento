## MODIFIED Requirements

### Requirement: Log a set
For each set the person SHALL be able to confirm the load, enter reps done and check the set off. "Reps left in the tank" (0, 1, 2, 3, 4, 5 or more) SHALL be optional, and an unanswered one SHALL be saved as not answered. The set SHALL be saved on the phone immediately.

#### Scenario: Log
- **WHEN** the person logs a set
- **THEN** it is saved locally with load, reps and reps in reserve, and the next set is shown

#### Scenario: Reps left skipped
- **WHEN** the person checks a set off without picking reps left
- **THEN** the set is saved with no reps in reserve, and no number is guessed

#### Scenario: Interrupted
- **WHEN** the app is closed mid-session
- **THEN** logged sets are kept and the session can be resumed

### Requirement: Finish a session
A session SHALL count as finished only when the person presses finish after at least one weighted exercise. Finishing SHALL offer the optional soreness question (see safety-screening) and SHALL NOT wait for an answer.

#### Scenario: Finish early
- **WHEN** the person finishes after one weighted exercise
- **THEN** the session counts as finished with no "incomplete" wording

## ADDED Requirements

### Requirement: Type any weight
The person SHALL be able to type any weight for an exercise, with a comma or a dot, besides stepping it up or down. It SHALL apply to the sets still to log.

#### Scenario: Odd weight
- **WHEN** the person types 22,3 and checks the set off right away
- **THEN** the set is saved with 22.3 kg

#### Scenario: Not a weight
- **WHEN** the person types something that is not a usable weight
- **THEN** the weight stays as it was

### Requirement: Add or remove a set for today
The person SHALL be able to add a set or take one off for today. Logged sets SHALL NOT be removed, and at least one set SHALL remain.

#### Scenario: One fewer
- **WHEN** 2 of 3 sets are logged and the person removes a set
- **THEN** the exercise has 2 sets and counts as done
