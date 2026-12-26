## MODIFIED Requirements

### Requirement: Own rewards per milestone
The person SHALL write their own reward for milestones (3, 6 and 12 workouts and 4, 8 and 12 complete weeks by default, plus custom complete-week or total-session milestones), edit it any time, and see example ideas as examples only. Rewards SHALL be private by default.

#### Scenario: Write a reward
- **WHEN** the person writes "new gym shoes" for 4 weeks
- **THEN** it is saved with `shared: false`

## ADDED Requirements

### Requirement: Next reward on Home
Home SHALL show the closest own reward not reached yet and how many workouts or weeks are left to it. With none written, it SHALL offer to write one.

#### Scenario: One to go
- **WHEN** the person has 2 workouts and a reward "foot massage" at 3
- **THEN** Home shows "1 more to: foot massage"
