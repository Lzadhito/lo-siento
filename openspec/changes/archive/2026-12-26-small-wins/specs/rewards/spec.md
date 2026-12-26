## MODIFIED Requirements

### Requirement: Own rewards per milestone
The person SHALL write their own reward for milestones (steps 3, 6 and 12 of the current path and 4, 8 and 12 complete weeks by default, plus custom complete-week or total-session milestones), edit it any time, and see example ideas as examples only. Setup SHALL offer to write the first one, optional. Rewards SHALL be private by default.

#### Scenario: Write a reward
- **WHEN** the person writes "new gym shoes" for 4 weeks
- **THEN** it is saved with `shared: false`

#### Scenario: Reward on the path
- **WHEN** the person reaches step 3 with "foot massage" written there
- **THEN** the reward moment shows it with a "Claimed" button
