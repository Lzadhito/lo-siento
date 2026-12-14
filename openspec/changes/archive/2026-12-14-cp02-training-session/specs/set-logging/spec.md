# set-logging Specification

## Purpose
Let the person log each set in a few taps at the gym and always know what to do next.

## ADDED Requirements

### Requirement: Log a set
For each set the person SHALL be able to confirm the load and enter reps done, then answer "how many more could you do?" (0, 1, 2, 3, 4, 5 or more). The set SHALL be saved on the phone immediately.

#### Scenario: Log
- **WHEN** the person logs a set
- **THEN** it is saved locally with load, reps and reps in reserve, and the next set is shown

#### Scenario: Interrupted
- **WHEN** the app is closed mid-session
- **THEN** logged sets are kept and the session can be resumed

### Requirement: Rest timer
After a set, a rest timer SHALL start at 60 seconds, show up to 90 seconds, and be skippable. It SHALL keep working after the screen sleeps by using timestamps, not ticks.

#### Scenario: Rest
- **WHEN** a set is logged
- **THEN** the timer shows the remaining rest and the next-set target

### Requirement: Timed and carry exercises
Carry and hold exercises SHALL log seconds (per hand or side where the target says so) instead of reps.

#### Scenario: Farmer carry
- **WHEN** the person logs a carry
- **THEN** it records seconds and load, with no rep count

### Requirement: Finish a session
A session SHALL count as finished only when the person presses finish after at least one weighted exercise. Finishing SHALL ask for soreness after the session (see safety-screening).

#### Scenario: Finish early
- **WHEN** the person finishes after one weighted exercise
- **THEN** the session counts as finished with no "incomplete" wording
