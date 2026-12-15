# low-energy-alarm Specification

## Purpose

Notice when low intake and weaker sessions come together, and suggest eating more instead of pushing harder.

## Requirements

### Requirement: Alarm per RULES.md
When load or reps go down 2 finished sessions in a row AND the 3-day average of logged calories is below 80% of the allowance, Home SHALL suggest eating or resting, with cheap pre-training food ideas. When the food log is empty for those days, it SHALL only ask how eating has been. Otherwise it SHALL show nothing.

#### Scenario: Low intake and drops
- **WHEN** the last 2 sessions each dropped and the 3-day average is 60% of the allowance
- **THEN** Home shows a gentle card suggesting food or rest, with 3 cheap ideas

#### Scenario: Empty log
- **WHEN** the last 2 sessions dropped and nothing was logged in 3 days
- **THEN** Home only asks how eating has been, without a conclusion
