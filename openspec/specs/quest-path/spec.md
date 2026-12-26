# quest-path Specification

## Purpose

TBD - created by archiving change small-wins. Update Purpose after archive.

## Requirements

### Requirement: Every workout is a step
Home SHALL show a path of 12 steps with stops at 1, 3, 6, 9 and 12 and the next stop named. Each counted workout SHALL move one step. After 12 a new path SHALL start, and finished paths stay visible.

#### Scenario: Near a stop
- **WHEN** the person is on step 5
- **THEN** Home shows 1 more to the next stop

#### Scenario: History before this feature
- **WHEN** a person with 14 past workouts opens the app after the update
- **THEN** one path is finished, the second is at step 2, and no celebration floods in

### Requirement: Double step for coming back
The first counted workout after 5 or more days without one SHALL move two steps. The text SHALL NOT mention the days away.

#### Scenario: Back after a week
- **WHEN** the last workout was 7 days ago and the person walks 15 minutes
- **THEN** the path moves two steps with "Good to see you"

### Requirement: One true win
After every counted workout the reward moment SHALL show one fact from the person's own history (longest walk, minutes this week, a load that went up, or total workouts), never a comparison with others or a drop.

#### Scenario: Longest walk
- **WHEN** the person walks 20 minutes and the longest before was 15
- **THEN** the moment shows "Longest walk yet: 20 minutes"

### Requirement: Nothing is taken away
Days without a workout SHALL never move the path back, and no screen SHALL show a streak in days.

#### Scenario: A quiet month
- **WHEN** the person doesn't work out for a month
- **THEN** the path is unchanged
