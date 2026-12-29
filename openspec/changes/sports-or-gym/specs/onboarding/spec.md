## ADDED Requirements

### Requirement: Side quests are picked in onboarding
Onboarding SHALL ask which side quests the person wants: gym, any number of sports, or both. At least one SHALL be picked. The gym level SHALL only be asked when gym is picked.

#### Scenario: Sports only
- **WHEN** the person picks Padel and Swimming and not Gym
- **THEN** no level is asked and the button saves the profile with those two

#### Scenario: Nothing picked
- **WHEN** the person taps the button with no side quest picked
- **THEN** the page asks for at least one and keeps every other answer
