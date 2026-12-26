# crown Specification

## Purpose

The crown a person earns by working out, the road to the castle that shows the way to the next one, and the moment it is earned.

## Requirements

### Requirement: Crown grows with steps
The app SHALL work out a person's crown from their total quest steps: none at 0, then leaves at 1, bronze at 6, silver at 12, gold at 24, jewels at 48 and royal at 96. It SHALL work offline and SHALL NOT be stored on the server. Time without workouts SHALL NOT change the crown.

#### Scenario: Between two crowns
- **WHEN** a person has 23 steps
- **THEN** they wear the silver crown

#### Scenario: Weeks off
- **WHEN** a person with the gold crown logs nothing for two months
- **THEN** they still wear the gold crown

### Requirement: Road to the castle
The path card SHALL show the twelve steps as a road ending at a castle, with the person's avatar and crown on their current step, chests on treat stops and the next crown at the castle. It SHALL fit 360 px without sideways scrolling, SHALL have a night version in Dark, and SHALL name the step for screen readers.

#### Scenario: Step 8
- **WHEN** a person on their first path has 8 steps
- **THEN** the avatar stands on step 8 wearing the bronze crown and the castle shows the silver crown

### Requirement: Crowning
When a workout earns a new crown, the reward dialog SHALL show that crown landing on the avatar. When one workout passes several crowns, only the highest SHALL show. With reduced motion the crown SHALL be shown already in place.

#### Scenario: Path finished
- **WHEN** a workout brings a person to 12 steps
- **THEN** one dialog shows the silver crown on their avatar, together with anything else that workout unlocked

### Requirement: Crown collection
Achievements SHALL show all six crowns, the earned ones in color and the rest as shapes, without a word about being behind.

#### Scenario: Two earned
- **WHEN** a person with 8 steps opens Achievements
- **THEN** leaves and bronze are in color and four are shapes

### Requirement: Crown stays private
Friends SHALL NOT see a person's crown.

#### Scenario: Friend's list
- **WHEN** a friend opens Friends
- **THEN** the person's avatar shows without a crown
