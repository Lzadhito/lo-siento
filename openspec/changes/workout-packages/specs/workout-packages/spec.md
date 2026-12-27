# workout-packages

## ADDED Requirements

### Requirement: Pick a package
Today SHALL let the person pick one ready-made package or Full body, and change it any time. The pick SHALL work offline, sync to the person's own profile, and SHALL NOT be readable by friends. Full body SHALL be the default.

#### Scenario: Pick Functional strength
- **WHEN** the person opens the package picker with no signal and taps Functional strength
- **THEN** the recommended session is its first session, and still is after a reload

#### Scenario: Back to Full body
- **WHEN** the person picks Full body again
- **THEN** the A or B that was due is recommended

### Requirement: Sessions take turns
The recommended session SHALL be the one after the last finished session of the picked package, starting again after the last. Other workouts SHALL NOT move it, and nothing SHALL mention missed sessions.

#### Scenario: Next in turn
- **WHEN** the last finished package session was 3 of 3
- **THEN** 1 of 3 is recommended, however long ago that was

#### Scenario: Another day in between
- **WHEN** the person finishes session 1, then a Chest day
- **THEN** session 2 is recommended

### Requirement: Same safety as every session
Package sessions SHALL follow the quick check, knee mode, load and swap rules, and SHALL hold only back-friendly exercises from `docs/CONTENT.md`.

#### Scenario: Back hurts
- **WHEN** "Back hurts" is tapped before session 1
- **THEN** the goblet squat becomes the squat to bench and the farmer carry becomes the dead bug

#### Scenario: Knee mode
- **WHEN** knee mode is on without knee pain today and session 2 is due
- **THEN** the step-up gives way to the squat to bench

#### Scenario: Hand hurts
- **WHEN** "Hand or wrist hurts" is tapped with a package session due
- **THEN** today becomes Legs & glutes and the package session stays due
