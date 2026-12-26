## MODIFIED Requirements

### Requirement: Rest timer
After a set, a rest timer SHALL start at 60 seconds and be skippable. It SHALL show in one bar over the full width at the bottom of the screen, and stay in view while the page scrolls. It SHALL keep working after the screen sleeps by using timestamps, not ticks.

#### Scenario: Rest
- **WHEN** a set is logged and another set of that exercise is left
- **THEN** the bar shows the remaining rest, the exercise and the next-set target

#### Scenario: Another exercise
- **WHEN** a set of another exercise is logged during a rest
- **THEN** the bar shows the rest for that exercise only

## ADDED Requirements

### Requirement: Correct a logged set
Until the session is finished, the person SHALL be able to correct the weight and reps of any logged set. Reps in reserve SHALL stay as answered. Sets still to log SHALL follow the corrected weight only when it was the last logged set and the weight was not changed since.

#### Scenario: Wrong weight
- **WHEN** the person logs set 1 at 40 kg, then corrects it to 30 kg
- **THEN** set 1 is saved with 30 kg and set 2 is suggested at 30 kg

#### Scenario: Weight picked by hand
- **WHEN** the person changed the weight after set 1 and then corrects set 1
- **THEN** only set 1 changes

#### Scenario: Not a weight
- **WHEN** the person types something that is not a usable weight and saves
- **THEN** nothing is saved and a hint shows

### Requirement: Finished sections stand out
A section of the workout screen that is done SHALL have a green outline, in the light and the dark look.

#### Scenario: Last set
- **WHEN** the last set of an exercise is checked off
- **THEN** that exercise's card gets a green outline and the open ones keep theirs

### Requirement: A weight per set
Every set still to log SHALL have its own weight control. A changed weight SHALL also go to the sets after it, up to the next one that was changed itself.

#### Scenario: Heavier last set
- **WHEN** the person raises the weight of set 3 only
- **THEN** sets 1 and 2 keep their weight and set 3 is logged with its own

#### Scenario: One weight for all
- **WHEN** the person changes set 1 and no other set was changed
- **THEN** all sets after it get the same weight

### Requirement: One line per set
The set number, weight, reps and check of a set SHALL sit on one line on a 360 px wide screen, also while a checked set is corrected.

#### Scenario: Long weight
- **WHEN** the current set has a weight like 122.5 kg on a 360 px wide screen
- **THEN** the whole number is visible and all buttons are on the same line
