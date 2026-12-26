# Spec Delta

## MODIFIED Requirements

### Requirement: Map of complete weeks
Home SHALL show this week's sessions against the target. Profile SHALL show the last 12 weeks as a calendar row (complete weeks filled), the current run of complete weeks, and the total sessions. Incomplete weeks SHALL NOT be red.

#### Scenario: Streak
- **WHEN** the last 3 finished weeks were complete and this week is in progress
- **THEN** Profile says 3 weeks in a row
