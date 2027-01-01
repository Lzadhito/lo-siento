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

### Requirement: Weekly training of Quick and Split
Quick SHALL train every main muscle on at least 2 days a week. Both splits SHALL do so too, with at least 10 sets a week for each big muscle. The picker SHALL NOT label packages as minimum or ideal.

#### Scenario: Full body split
- **WHEN** Chest, Legs, Back and Arms are done in a week at normal set counts
- **THEN** front thighs, glutes and hamstrings get at least 10 sets each, spread over Legs and Arms

#### Scenario: Cards without a label
- **WHEN** the package picker is open
- **THEN** each button shows its name and days a week, and nothing about minimum or ideal

### Requirement: Source of the guideline
The picker SHALL have a button "Based on ACSM guidelines" above the packages. It SHALL open what Quick and Split give, which packages that covers, the year and a link to the paper. It SHALL say that ACSM did not check the workouts, and SHALL NOT suggest an endorsement.

#### Scenario: Open the source with no signal
- **WHEN** the person taps the button offline
- **THEN** the explanation of Quick and Split and the source show

### Requirement: Shared first weeks
Both functional packages SHALL have the same gentle start, counted once from the first finished session of either.

#### Scenario: Switch after five weeks
- **WHEN** a person who started Functional five weeks ago switches to Split
- **THEN** the sets ask for 10-12 reps and weights can go up by themselves

#### Scenario: Start with Split
- **WHEN** a person who never did Functional starts with Split
- **THEN** the sets ask for 12-15 reps and no weight goes up by itself
