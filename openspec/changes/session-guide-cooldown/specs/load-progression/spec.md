# Spec Delta

## ADDED Requirements

### Requirement: Last time and today
Each weighted exercise with history SHALL show what was done last time, today's load, and one short reason for going up, easing, or staying. When it stays, the reason SHALL say what would move it up. The wording SHALL stay neutral.

#### Scenario: Up
- **WHEN** every set reached 12 reps with 2 or more left last time
- **THEN** the card shows the last load and reps, today's higher load, and that the aim is 10 again

#### Scenario: Same
- **WHEN** last time was 12, 11, 10
- **THEN** the card keeps the load and says 12 on every set with 2 left moves it up

#### Scenario: Eased
- **WHEN** the load went down
- **THEN** the card says it is eased so the form stays good

#### Scenario: Sore back today
- **WHEN** the quick check says the back hurts
- **THEN** the card does not suggest adding weight

#### Scenario: First time
- **WHEN** the person has never done the exercise
- **THEN** the card says today finds the right weight, with no "last time"

### Requirement: Next time at the finish
The finish screen SHALL list the next load for every weighted exercise done, including those that stay the same.

#### Scenario: Nothing changed
- **WHEN** no load changed in a session
- **THEN** "Next time" still lists each exercise with its load and what would move it up

### Requirement: Ease on the first session back
After more than 14 days without a finished session, every saved load SHALL be eased by the break rule when the first session back starts, once, and SHALL NOT be eased again when it finishes.

#### Scenario: Three weeks off
- **WHEN** the person returns after 21 days with a saved load of 40 kg on a machine
- **THEN** the first session back starts at 35 kg and finishing it does not lower the load again

#### Scenario: Person changes the eased load
- **WHEN** the person taps the load back up in that session
- **THEN** their load is kept
