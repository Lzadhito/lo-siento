# Spec Delta

## ADDED Requirements

### Requirement: Quick and Split on one card
The package picker SHALL show Full body and Functional as one card each, with a Quick and a Split button. Each button SHALL show its days a week, and the one the person follows SHALL be marked. One tap SHALL pick it.

#### Scenario: Pick the functional split
- **WHEN** the person opens the package picker with no signal and taps Split on the Functional card
- **THEN** the sheet closes and Today shows Functional split with Push suggested

#### Scenario: Days are visible before picking
- **WHEN** the package picker is open at 360 px width
- **THEN** the Functional card shows 2-3 days for Quick and 4 days for Split, each on one line

#### Scenario: Already following Functional
- **WHEN** a person who followed Functional before the update opens the picker
- **THEN** Quick is marked on the Functional card and their next session is unchanged

### Requirement: Functional split sessions
The functional split SHALL have the days Push, Climb, Pull and Carry, built only from exercises in `docs/CONTENT.md`, and SHALL train each main muscle on at least 2 of its 4 days.

#### Scenario: A normal week
- **WHEN** all four days are done in a week at normal set counts
- **THEN** chest, back, shoulders, front thighs, glutes and hamstrings get at least 10 sets each, on at least 2 days

#### Scenario: Back hurts
- **WHEN** the quick check says the back hurts on any of the four days
- **THEN** no move loads the back and at least 3 moves are left

### Requirement: Minimum and Ideal
The picker SHALL tag Quick as Minimum, and a split as Ideal only when it trains every main muscle on at least 2 days and the big muscles with at least 10 sets a week.

#### Scenario: Functional card
- **WHEN** the package picker is open
- **THEN** Functional shows Minimum on Quick and Ideal on Split

#### Scenario: A split that falls short
- **WHEN** a split trains a big muscle on one day only
- **THEN** its button shows the days a week without a tag

### Requirement: Source of the guideline
The picker SHALL name ACSM as the source, with what Minimum and Ideal mean, the year and a link to the paper. It SHALL say that ACSM did not check the workouts, and SHALL NOT suggest an endorsement.

#### Scenario: Open the source with no signal
- **WHEN** the person taps "Based on ACSM guidelines" offline
- **THEN** both meanings and the source show

### Requirement: Shared first weeks
Both functional packages SHALL have the same gentle start, counted once from the first finished session of either.

#### Scenario: Switch after five weeks
- **WHEN** a person who started Functional five weeks ago switches to Split
- **THEN** the sets ask for 10-12 reps and weights can go up by themselves

#### Scenario: Start with Split
- **WHEN** a person who never did Functional starts with Split
- **THEN** the sets ask for 12-15 reps and no weight goes up by itself
