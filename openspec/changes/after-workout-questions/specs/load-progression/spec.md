# Spec Delta

## ADDED Requirements

### Requirement: Too easy asks for more next time
An exercise marked too easy SHALL go up one step next time when every set at the working weight had 10 or more reps, there were at least 2 such sets, the step is at most 15% of the load, and nothing holds the weight today. Otherwise it SHALL get one more set the next time it is done, once, on days that allow extra work. "Next time" on the done screen SHALL show which.

#### Scenario: More weight
- **WHEN** 3 sets of 10 at 40 kg on a machine are marked too easy
- **THEN** next time is 42.5 kg

#### Scenario: One more set
- **WHEN** a plank or a glute bridge at bodyweight is marked too easy
- **THEN** it has one more set next time, and the usual count after that

#### Scenario: Already going up
- **WHEN** the weight already goes up by itself
- **THEN** the answer adds nothing on top
