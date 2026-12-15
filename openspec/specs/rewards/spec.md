# rewards Specification

## Purpose

TBD - created by archiving change cp06-consistency. Update Purpose after archive.

## Requirements

### Requirement: Own rewards per milestone
The person SHALL write their own reward for milestones (4, 8, 12 complete weeks by default, plus custom complete-week or total-session milestones), edit it any time, and see example ideas as examples only. Rewards SHALL be private by default.

#### Scenario: Write a reward
- **WHEN** the person writes "new gym shoes" for 4 weeks
- **THEN** it is saved with `shared: false`

### Requirement: Reached
When a milestone is reached, Home SHALL show the reward with a way to mark it claimed.

#### Scenario: Four weeks
- **WHEN** the 4th complete week finishes and a reward exists for it
- **THEN** Home shows the reward and a "Claimed" button

### Requirement: Food rewards are fine
A reward that mentions food SHALL show one line of gentle advice and still be saved.

#### Scenario: Martabak
- **WHEN** the reward text mentions martabak
- **THEN** one gentle line shows and the reward is saved
