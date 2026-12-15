# consistency-map Specification

## Purpose

Show recent weeks as a calm map of sessions done, with no judgment for missed weeks.

## Requirements

### Requirement: Map of complete weeks
Home SHALL show this week's sessions against the target, the last 12 weeks as a calendar row (complete weeks filled), the current run of complete weeks, and the total sessions. Incomplete weeks SHALL NOT be red.

#### Scenario: Streak
- **WHEN** the last 3 finished weeks were complete and this week is in progress
- **THEN** Home says 3 weeks in a row
