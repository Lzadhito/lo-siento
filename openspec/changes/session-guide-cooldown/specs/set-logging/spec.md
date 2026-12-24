# Spec Delta

## ADDED Requirements

### Requirement: Reps start from last time
When today's load is the same as the last finished session with that exercise, each set SHALL start at the reps (or seconds) done in the same set then. When the load changed, or there is no history, it SHALL start at the bottom of the target. The person SHALL be able to change it, and nothing SHALL be logged until they confirm the set.

#### Scenario: Same load
- **WHEN** last time was 20 kg for 12, 11, 10 and today is 20 kg
- **THEN** the three sets start at 12, 11 and 10

#### Scenario: Load went up
- **WHEN** last time was 20 kg for 12, 12, 12 and today is 22.5 kg
- **THEN** every set starts at 10

#### Scenario: Exercise was not in the last session
- **WHEN** the last session did not include this exercise
- **THEN** the most recent finished session that did is used

#### Scenario: Swapped exercise
- **WHEN** an exercise is swapped for another one
- **THEN** the stand-in uses its own history, not the replaced exercise's

#### Scenario: No signal
- **WHEN** the phone is offline
- **THEN** the prefill works the same
