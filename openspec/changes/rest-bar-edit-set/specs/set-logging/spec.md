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
