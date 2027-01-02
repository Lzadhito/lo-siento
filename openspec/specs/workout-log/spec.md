# workout-log Specification

## Purpose

TBD - created by archiving change edit-finished-workouts. Update Purpose after archive.

## Requirements

### Requirement: Open a finished workout from the calendar
The Home calendar SHALL open the finished gym workout of a tapped day when it is the only thing on that day, and list the gym workouts of the day otherwise.

#### Scenario: One workout
- **WHEN** the person taps a day with one gym workout and no class or walk
- **THEN** that workout opens

#### Scenario: More than one
- **WHEN** the person taps a day with two gym workouts
- **THEN** both are listed under the calendar and each opens on tap

### Requirement: Correct or remove a finished workout
The person SHALL be able to change a set's weight and reps, add or remove a set, and delete the workout.

#### Scenario: Corrected weight
- **WHEN** the weight of a set in the latest workout of an exercise is corrected
- **THEN** the next weight for that exercise follows the corrected sets

#### Scenario: Delete
- **WHEN** the person taps "Delete workout" and confirms the warning
- **THEN** the workout and its sets no longer count anywhere, and its pain checks are kept

### Requirement: Reopen the finish screen
The person SHALL be able to open the finish screen of a past gym workout again, and delete the workout from it after confirming a warning.

#### Scenario: Days later
- **WHEN** the person opens a past workout and taps "See the celebration"
- **THEN** its step, win, week count, levels, shield and unlocks show as of that workout
