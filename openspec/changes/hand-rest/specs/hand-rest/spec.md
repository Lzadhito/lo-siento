## ADDED Requirements

### Requirement: Hurt hand in the quick check
The quick check SHALL offer a "Hand or wrist hurts" option with a choice of left, right or both. Picking the option without a side SHALL count as both.

#### Scenario: Right hand
- **WHEN** the person taps "Hand or wrist hurts", then "Right", and starts
- **THEN** the session saves a `hand_right` pain row and shows a note about resting the right hand

### Requirement: No gripping with a hurt hand
While a hand hurts, the session SHALL leave out every exercise flagged `uses_hands`, replacing it with an approved hands-free stand-in for the same slot when one exists.

#### Scenario: Session A with a hurt hand
- **WHEN** either hand hurts on an A day
- **THEN** the leg press and glute bridge stay, the presses, pulls and carry are skipped, and bird dog and the arm bike are hidden

#### Scenario: Goblet squat
- **WHEN** a hand hurts and the plan has the goblet squat
- **THEN** it becomes the bodyweight squat to bench

### Requirement: Upper picks move to legs
A hurt hand SHALL turn an Upper body or Chest pick into Legs & glutes for that session, unless the knee check says stop legs.

#### Scenario: Upper body pick
- **WHEN** the person picked Upper body and a hand hurts
- **THEN** the session starts as Legs & glutes
