# Spec Delta

## MODIFIED Requirements

### Requirement: Next session alternates A and B
Today's recommended session SHALL be the opposite of the person's last finished A or B session, or A when there is none, unless the week has fewer days than workouts left (see "Shorter week"). Finished focus sessions SHALL NOT change which of A or B is next.

#### Scenario: First session
- **WHEN** a person with no finished sessions opens the app
- **THEN** session A is offered

#### Scenario: After a finished session
- **WHEN** the last finished A or B session was A and the week still fits the target
- **THEN** session B is offered next, whether it is the next day or two weeks later

#### Scenario: After a focus session
- **WHEN** the last finished A or B session was A, and a Legs & glutes session was finished after it
- **THEN** session B is still next in the rotation

#### Scenario: Missed time
- **WHEN** the person has not trained for days
- **THEN** nothing says "missed", "overdue" or "catch up", and the A and B rotation is unchanged

## ADDED Requirements

### Requirement: Shorter week
When the workouts left this week are more than the days left, today included, the recommendation SHALL be the half of the body (Upper body or Legs & glutes) that has rested, alternating over the days left, or full body when one day is left and both halves have rested. Its main lifts SHALL get one extra set, on at most 3 days per missed workout. Nothing SHALL change in the first week of training, after more than 14 days off, after training today, or when both halves are still resting.

#### Scenario: Saturday with three workouts left
- **WHEN** the target is 4, the only workout this week was Tuesday and today is Saturday
- **THEN** Upper body is recommended with one extra set per main lift, and Legs & glutes on Sunday

#### Scenario: Week still fits
- **WHEN** the target is 4, the only workout this week was Tuesday and today is Friday
- **THEN** the usual A or B is recommended

#### Scenario: Rough day
- **WHEN** the quick check says low energy or back hurts, or the short version is chosen
- **THEN** no extra set is added

#### Scenario: Own pick
- **WHEN** the person picks another session
- **THEN** it opens with its normal sets

#### Scenario: Wording
- **WHEN** the recommendation changed
- **THEN** one line says how many days are left and what today trains, with nothing about missed workouts
