# load-progression Specification

## Purpose

Pick the right load for the next session from what the person actually did, following docs/RULES.md.

## Requirements

### Requirement: Calibration
The first 2 sessions of each exercise SHALL start from the tier's starting load and adjust after each set but the last: 10 or more reps with 5+ in reserve goes up one step, failing before 8 reps or broken form goes down one step, anything else keeps the load.

#### Scenario: Easy first set
- **WHEN** set 1 of a new exercise has 10 reps with 5 or more in reserve
- **THEN** the load goes up one step for the next set

### Requirement: Going up
The load SHALL go up one step for the next session when every set at the working weight, at least 2 of them, reaches the top reps with 2 or more left. When some of those sets have no answer for reps left and none has under 2, the load SHALL go up after two such sessions in a row at the same weight. Moves that are not back-safe SHALL NOT go up without an answer. The top SHALL be 12 reps when the step is up to 15% of the load, 15 up to 25%, 20 up to 40%, and 25 above that.

#### Scenario: All sets at 12
- **WHEN** a finished session has 12, 12, 12 at 20 kg on a machine with 2 or more left on each
- **THEN** next session shows 22.5 kg

#### Scenario: Never answers reps left
- **WHEN** two sessions in a row have 12, 12, 12 at 20 kg with no answers
- **THEN** the next session shows 22.5 kg

#### Scenario: Hard last set
- **WHEN** every set reached 12 and one had 0 or 1 left
- **THEN** the load stays

#### Scenario: Big jump
- **WHEN** a machine is at 10 kg and every set reaches 12 with 2 left
- **THEN** the load stays and the goal grows toward 15

### Requirement: Going down
The load SHALL go down when: sharp pain stopped the exercise (20%), the best set was under 8 reps two sessions in a row (10%), or the person has not trained for over 2 weeks (10%). Low energy or poor sleep SHALL keep the load and remove one set.

#### Scenario: Two weak sessions
- **WHEN** the best set is under 8 reps two sessions in a row
- **THEN** the load drops 10%

#### Scenario: First sessions after an increase
- **WHEN** the load went up and the next two sessions reach 8 and then 9 reps
- **THEN** the load stays

### Requirement: Per-person settings
Current load, calibration state and seat/pad notes SHALL be stored per person per exercise. Load history SHALL stay tied to the exercise's pattern.

#### Scenario: Seat note
- **WHEN** the person saves a seat note on an exercise
- **THEN** it appears next time they do that exercise, and is not visible to anyone else's profile

### Requirement: Explained and gentle
The app SHALL show last time's sets, today's goal, each set's weight and the next weights as numbers, without a sentence that explains them. It SHALL NOT use words like "failed" or red styling.

#### Scenario: Load goes down
- **WHEN** the load drops
- **THEN** "Next time" shows the old and the new weight, with no judging words

### Requirement: Step size
A step SHALL be 5% of the load rounded to the equipment's smallest step, and never less than one smallest step: machine and barbell 2.5 kg, dumbbell 1 kg under 10 kg and 2 kg from 10 kg.

#### Scenario: Heavy leg press
- **WHEN** a machine load of 100 kg goes up
- **THEN** the new load is 105 kg

#### Scenario: Light dumbbell
- **WHEN** a 4 kg dumbbell goes up
- **THEN** the new load is 5 kg

### Requirement: Working weight
The load for the next session SHALL follow the heaviest weight used for at least 2 sets of the exercise, or the last set's weight when no weight was used twice.

#### Scenario: Lighter last set
- **WHEN** the sets were 20, 20 and 17.5 kg
- **THEN** the next session starts from 20 kg

### Requirement: Goal for today
Each exercise with automatic progression and history SHALL show a goal per set: 1 rep more than last time on up to two sets that are below the top, or 8 or more after an increase. The set rows SHALL still start at last time's reps.

#### Scenario: Building reps
- **WHEN** last time was 10, 10, 10 at the same load
- **THEN** the goal is 11, 11, 10 and set 1 starts at 10

### Requirement: Set to set
After a set under 8 reps or with broken form (asked in the first 2 sessions), the next set's load SHALL go down one step. After a set at the top reps with 5 or more left, it SHALL go up one step, at most once per exercise per session. The rest bar SHALL name the next set's weight.

#### Scenario: Too heavy
- **WHEN** set 1 ends at 6 reps
- **THEN** set 2 shows one step less, and the rest bar names it

### Requirement: Set to set in calibration
In calibration, 10 reps with 5 or more left SHALL be enough to go up, after every set, but once per session when the step is more than 15% of the load.

#### Scenario: Light machine
- **WHEN** 5 kg went up to 7.5 kg after set 1 and set 2 is easy too
- **THEN** set 3 stays at 7.5 kg

### Requirement: Weight set by hand
A load the person set by hand in a session SHALL NOT be changed by the app in that session.

#### Scenario: Own weight
- **WHEN** the person typed a weight for this exercise today
- **THEN** no set changes it

### Requirement: Days without increases
The load SHALL NOT go up, between sets or for the next session, on a low-energy or sore-back day, for leg exercises while knee mode is on, after stopping for pain, or while pregnant or breastfeeding. Changing it by hand SHALL stay possible.

#### Scenario: Low energy
- **WHEN** every set reaches the top on a low-energy day
- **THEN** the load stays

### Requirement: Carries
A weighted carry SHALL aim for 5 seconds more than last time. When every set is 10 seconds or more over the target two sessions in a row, the load SHALL go up one step and the time SHALL return to the target.

#### Scenario: Carry goes up
- **WHEN** a 30-second carry is held for 40 seconds on every set in two sessions in a row
- **THEN** the next session shows one step more and 30 seconds
