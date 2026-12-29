## ADDED Requirements

### Requirement: Road to the throne
The onboarding page SHALL be drawn as a road from a far castle to its throne room, with four stops that group the questions: who you are, your body, your plan, and your reminder and treat.

#### Scenario: Whole road
- **WHEN** the page is shown
- **THEN** a far castle is at the top, the four stops follow in order, and the throne room is at the end

### Requirement: The avatar walks the road
The person's avatar SHALL stand at the first stop that isn't finished, and finished stops SHALL carry a flag. A stop with only optional questions SHALL count as finished once one of them is answered, and SHALL never hold up the button.

#### Scenario: First stop done
- **WHEN** the person has given a valid nickname and birth year
- **THEN** the first stop shows a flag and the avatar stands at the second

#### Scenario: Optional stops left empty
- **WHEN** every required answer is valid and no training day, reminder or treat is picked
- **THEN** the button still saves the profile and opens Home

### Requirement: Pictures stay in the background
The pictures SHALL be hidden from screen readers except the throne, SHALL have a night version in Dark, and SHALL NOT move with reduced motion.

#### Scenario: Reduced motion
- **WHEN** the phone asks for reduced motion and a stop is finished
- **THEN** the avatar is shown at the next stop without hopping

### Requirement: The crown is still to be earned
The throne SHALL be shown empty with a line saying the first crown takes one workout. Onboarding SHALL NOT give a crown, and SHALL NOT ask or guess king or queen.

#### Scenario: End of the road
- **WHEN** the person reaches the end of the page
- **THEN** the throne is empty, the page says "First crown: 1 workout", and their avatar on Home has no crown yet
