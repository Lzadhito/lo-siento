# Spec Delta

## Purpose

Shows a full body split round as a shield that gets painted muscle by muscle, and keeps every finished shield.

## ADDED Requirements

### Requirement: Shield as the muscle picker
With the full body split, Today SHALL show the round as a shield with one quarter per muscle, painted when that muscle was trained this round, and the selected muscle highlighted. Each quarter SHALL be a button of at least 48 by 48 px at 360 px width, named with its muscle and whether it is done.

#### Scenario: Two muscles trained
- **WHEN** Chest and Legs were trained this round
- **THEN** their quarters are painted, Back is highlighted and Arms is unpainted

#### Scenario: Painted muscle picked again
- **WHEN** the person taps the painted Chest quarter
- **THEN** today's session is the chest session and the other quarters don't change

#### Scenario: Muscle ruled out today
- **WHEN** the quick check rules out the legs session
- **THEN** the Legs quarter can't be tapped, and the other quarters can

### Requirement: Shield waits
An unfinished shield SHALL stay as it is for any length of time, and SHALL come back unchanged when the person returns from another package. The app SHALL NOT show a deadline or a word about time passed.

#### Scenario: Three weeks off
- **WHEN** a person with two painted quarters trains again after three weeks
- **THEN** the same two quarters are painted

### Requirement: Painting after a workout
After a split workout that trained a new muscle of the round, the finish moment SHALL show the shield with that quarter newly painted. After a repeated muscle it SHALL show nothing about the shield.

#### Scenario: Third muscle
- **WHEN** the third muscle of a round is finished
- **THEN** one row shows the shield with three painted quarters

#### Scenario: Same muscle twice
- **WHEN** a finished workout trained a muscle that was already painted
- **THEN** the finish moment has no shield row

### Requirement: Finishing a shield
When a workout trains the last muscle of a round, the finished shield SHALL fill the screen for about 2 seconds and a tap SHALL skip it. With reduced motion it SHALL be shown in place. It SHALL be celebrated once per phone.

#### Scenario: Fourth muscle
- **WHEN** the last unpainted muscle is finished
- **THEN** the whole shield shows with its number, and Today starts an unpainted shield

#### Scenario: Crown in the same workout
- **WHEN** the same workout also earns a crown
- **THEN** the crown fills the screen and the finished shield shows as a row under it

#### Scenario: Last workout is not a step
- **WHEN** the last muscle's workout has logged sets but doesn't count as a workout
- **THEN** the finished shield shows in the small reward dialog

#### Scenario: Rounds from before this feature
- **WHEN** a person with three finished rounds opens the app after the update
- **THEN** three shields are on the shelf and none is celebrated

### Requirement: Shield shelf
Once a person follows the full body split or has a finished shield, Achievements SHALL show the eight emblems in their fixed order, the earned ones in color and the rest as shapes. Later shields SHALL repeat the order with a gold rim.

#### Scenario: Look back at a round
- **WHEN** the person taps an earned shield
- **THEN** its number, first and last day, number of workouts and number of sets show

#### Scenario: Ninth shield
- **WHEN** the person finishes a ninth round
- **THEN** the first emblem gets a gold rim and all eight stay in color

#### Scenario: Never used the split
- **WHEN** a person who only walks opens Achievements
- **THEN** there is no shield shelf

### Requirement: Shields come from workouts
Shields SHALL be worked out from the person's own finished split workouts, offline, and SHALL NOT add quest steps. Only deleting a workout SHALL take a shield or a painted quarter back. Friends SHALL NOT see shields.

#### Scenario: Steps stay the same
- **WHEN** a workout finishes a shield
- **THEN** the avatar moves as many steps as after any other workout

#### Scenario: Friend opens the profile
- **WHEN** a friend opens the person's profile
- **THEN** no shield shows
