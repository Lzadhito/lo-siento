# Spec Delta

## Purpose
Show how strong each muscle group is and which weights come next.

## ADDED Requirements

### Requirement: Level per muscle group
The app SHALL give legs, glutes, chest, back, shoulders and arms a strength level from the sets of finished workouts, also without signal. A set SHALL score kg x (1 + reps / 30), with at most 25 reps. Level 1 SHALL be 10 reps at the move's lighter starting weight, and each 10% more SHALL be one level. The second-best set of a workout SHALL count, and the group SHALL take the level of its best main move.

#### Scenario: Chest press
- **WHEN** the person finishes a workout with 20 kg x 10, 10, 10 on the machine chest press, which starts at 10 kg
- **THEN** chest is level 8

#### Scenario: One lucky set
- **WHEN** a workout has 30 kg x 10 once and 20 kg x 10 twice
- **THEN** the level comes from 20 kg

#### Scenario: No weight yet
- **WHEN** a group only has moves without weight
- **THEN** it shows no level and no low number

### Requirement: Never goes down
A level SHALL NOT drop after a break, a lighter day or a lower weight. It SHALL change only when a logged set is corrected or deleted.

#### Scenario: Back after a month
- **WHEN** the person returns after a month and lifts less
- **THEN** every level stays

### Requirement: Road ahead
Each group SHALL show the next weight that gives a higher level, and a road with the last weight passed, the current one and at least 4 ahead, each with its level. Weights SHALL be ones the equipment can be set to. The road SHALL NOT show dates or a deadline.

#### Scenario: Next stop
- **WHEN** chest is level 8 at 20 kg x 10 on a machine with 2.5 kg steps
- **THEN** the next stop is 22.5 kg x 10, level 9

### Requirement: New level after a workout
The finish screen SHALL show a group whose level went up in that workout, with the move and the set. When several went up, it SHALL show them together. When none did, it SHALL show nothing about levels.

#### Scenario: Level up
- **WHEN** the workout takes chest from 8 to 9
- **THEN** the finish screen shows "Chest level 9"

### Requirement: Private
Levels SHALL be visible only to the person, never to friends or in the shared picture.

#### Scenario: Friend opens the profile
- **WHEN** an accepted friend opens the person's profile
- **THEN** no strength level is shown
