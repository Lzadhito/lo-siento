## MODIFIED Requirements

### Requirement: Post-session soreness
Before finishing, the app SHALL offer "How sore are you?" as an optional 0 to 5 scale in one row, where 0 is not sore and 5 is very sore. Heavy soreness (4 or 5) SHALL remove one set from the next session. No answer SHALL change nothing.

#### Scenario: Heavy soreness
- **WHEN** the person reports heavy soreness
- **THEN** the next session has one set fewer per load exercise and the reason is shown

#### Scenario: Skipped
- **WHEN** the person finishes without answering
- **THEN** the session is finished and the next session keeps its sets
