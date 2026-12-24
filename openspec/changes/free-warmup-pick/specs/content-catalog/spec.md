## MODIFIED Requirements

### Requirement: Warm-up is a choice
The 5-minute warm-up SHALL be a choice with easy bike recommended and these other options: incline walk, recumbent bike, elliptical, flat walk, arm bike, stair climber and rowing machine. Options that strain a body part SHALL be flagged as data: stair climber `knee_heavy`; rowing machine `uses_hands` and `loads_back`; elliptical and arm bike `uses_hands`. The rowing machine SHALL have a form tip. The recommended option SHALL have none of these flags.

#### Scenario: Recommended is safe for everyone
- **WHEN** the content checks run
- **THEN** the recommended warm-up is not `knee_heavy`, `uses_hands` or `loads_back`

#### Scenario: Eight options
- **WHEN** the warm-up choice is read
- **THEN** it lists eight options and easy bike is recommended
