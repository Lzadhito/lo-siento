## ADDED Requirements

### Requirement: Reps left not answered
A set without an answer for reps left SHALL NOT raise the load, neither during calibration nor for the next session. The rules for going down SHALL keep working from the reps done.

#### Scenario: All sets at 12, not answered
- **WHEN** every set reaches 12 reps and at least one has no answer for reps left
- **THEN** the next session keeps the same load
