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
The functional split SHALL have the days Push, Climb, Pull and Carry, built only from exercises in `docs/CONTENT.md`, and SHALL reach each main muscle's weekly minimum at 4 days a week.

#### Scenario: Any week
- **WHEN** a four-day week starts on any of the four days
- **THEN** every main muscle gets at least its weekly minimum

#### Scenario: Back hurts
- **WHEN** the quick check says the back hurts on any of the four days
- **THEN** no move loads the back and at least 3 moves are left

### Requirement: Shared first weeks
Both functional packages SHALL have the same gentle start, counted once from the first finished session of either.

#### Scenario: Switch after five weeks
- **WHEN** a person who started Functional five weeks ago switches to Split
- **THEN** the sets ask for 10-12 reps and weights can go up by themselves

#### Scenario: Start with Split
- **WHEN** a person who never did Functional starts with Split
- **THEN** the sets ask for 12-15 reps and no weight goes up by itself
