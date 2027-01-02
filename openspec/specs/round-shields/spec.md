# round-shields Specification

## Purpose

Shows the cycle of every workout package as a shield that gets painted workout by workout, and keeps every finished shield.

## Requirements

### Requirement: Every package has a shield
Each workout package, Full body and My plan included, SHALL have a shield of 3 or 4 parts. A finished workout of the package with at least one logged set SHALL paint one unpainted part that it matches. The shield is finished when every part is painted, and the next workout starts a new one.

#### Scenario: Functional
- **WHEN** the three Functional days were each done once, in any order
- **THEN** the shield is finished

#### Scenario: Push & Pull
- **WHEN** a person did Push, Push and Push
- **THEN** both Push parts are painted and both Pull parts are not

#### Scenario: Full body
- **WHEN** a person finished four Full body workouts
- **THEN** the shield is finished, whatever moves were in them

#### Scenario: My plan changes
- **WHEN** a person with a finished My plan shield removes a day from the plan
- **THEN** the finished shield and the painted parts stay as they were

#### Scenario: Calisthenics level changes
- **WHEN** a person switches from Newcomer to Experienced with one part painted
- **THEN** the same part is still painted

#### Scenario: Just today
- **WHEN** a person finishes a single day picked under "Just today", or one the shorter week recommended
- **THEN** no shield changes

### Requirement: Shield as the day picker
For a package with set days, Today SHALL show the shield with one button per part, named with its day and whether it is done, and the selected day highlighted. Each button SHALL be at least 48 by 48 px at 360 px width. For Full body and My plan the shield SHALL only show progress.

#### Scenario: One day done
- **WHEN** the Lift day of Functional was done
- **THEN** its part is painted, Climb is highlighted and One side is unpainted

#### Scenario: Another order
- **WHEN** the person taps One side although Climb is suggested
- **THEN** today's session is One side, and Climb is suggested after it

#### Scenario: Painted day picked again
- **WHEN** the person taps a painted part
- **THEN** today's session is that day and the other parts don't change

#### Scenario: Day ruled out today
- **WHEN** the quick check rules out a day
- **THEN** its part can't be tapped, and the other parts can

### Requirement: Shield waits
An unfinished shield SHALL stay as it is for any length of time, one per package, and SHALL come back unchanged when the person returns from another package. The app SHALL NOT show a deadline or a word about time passed.

#### Scenario: Three weeks off
- **WHEN** a person with two painted parts trains again after three weeks
- **THEN** the same two parts are painted

#### Scenario: Package switched and back
- **WHEN** a person with one painted Functional part follows Calisthenics for a while and then picks Functional again
- **THEN** that Functional part is still painted

### Requirement: Painting after a workout
After a workout that painted a part, the finish moment SHALL show the shield with that part newly painted. After a workout that painted nothing it SHALL show nothing about the shield.

#### Scenario: Second part
- **WHEN** the second day of a shield is finished
- **THEN** one row shows the shield with two painted parts

#### Scenario: Same day twice
- **WHEN** a finished workout was a day already painted
- **THEN** the finish moment has no shield row

### Requirement: Finishing a shield
When a workout paints the last part, the finished shield SHALL fill the screen for about 2 seconds and a tap SHALL skip it. With reduced motion it SHALL be shown in place. It SHALL be celebrated once per phone.

#### Scenario: Last part
- **WHEN** the last unpainted day is finished
- **THEN** the whole shield shows with its number, and Today starts an unpainted shield

#### Scenario: Crown in the same workout
- **WHEN** the same workout also earns a crown
- **THEN** the crown fills the screen and the finished shield shows as a row under it

#### Scenario: Last workout is not a step
- **WHEN** the last workout has logged sets but doesn't count as a workout
- **THEN** the finished shield shows in the small reward dialog

#### Scenario: Cycles from before this feature
- **WHEN** a person with three finished cycles opens the app after the update
- **THEN** three shields are on the shelf and none is celebrated

### Requirement: Shield shelf
Once a person has a painted part or a finished shield, Achievements SHALL show the eight emblems in their fixed order, earned ones in color and the rest as shapes. Shields of all packages SHALL share one numbering, by the day they were finished. Later shields SHALL repeat the order with a gold rim.

#### Scenario: Two packages
- **WHEN** a person finished a Functional shield and then a Calisthenics shield
- **THEN** they are shields 1 and 2, with the tower and the oak

#### Scenario: Look back at a shield
- **WHEN** the person taps an earned shield
- **THEN** its number, package, first and last day, number of workouts and number of sets show

#### Scenario: Ninth shield
- **WHEN** the person finishes a ninth shield
- **THEN** the first emblem gets a gold rim and all eight stay in color

#### Scenario: Only walks
- **WHEN** a person who only walks opens Achievements
- **THEN** there is no shield shelf

### Requirement: Shields come from workouts
Shields SHALL be worked out from the person's own finished workouts, offline, and SHALL NOT add quest steps. Only undoing or deleting a workout SHALL take a shield or a painted part back. Friends SHALL NOT see shields.

#### Scenario: Steps stay the same
- **WHEN** a workout finishes a shield
- **THEN** the avatar moves as many steps as after any other workout

#### Scenario: Workout undone
- **WHEN** the person undoes the workout that painted the last part
- **THEN** the shield is open again with that part unpainted

#### Scenario: Friend opens the profile
- **WHEN** a friend opens the person's profile
- **THEN** no shield shows
