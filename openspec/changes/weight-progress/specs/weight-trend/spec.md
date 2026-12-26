# Spec Delta

## ADDED Requirements

### Requirement: Body weight with every workout
Today SHALL offer an optional body weight field, saved when the session starts or a class is logged. The last weight SHALL be shown as a hint and SHALL NOT be saved unless the person enters it. A second weight on the same day SHALL replace the first.

#### Scenario: Weighed before training
- **WHEN** the person enters 75.6 and starts the session
- **THEN** 75.6 kg is saved for today, offline

#### Scenario: Skipped
- **WHEN** the person starts the session without entering a weight
- **THEN** no body weight is saved

### Requirement: Body weight chart
Profile and the Weight page SHALL show body weight per day with kg and dates, and picking a day SHALL show its weight and that week's average, in neutral words.

#### Scenario: Pick a day
- **WHEN** the person taps a dot
- **THEN** its date, weight and week average show under the chart
