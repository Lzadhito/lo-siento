## MODIFIED Requirements

### Requirement: One true win
After every counted workout the reward moment SHALL show one fact from the person's own history (longest walk, minutes this week, a load that went up, the minutes of a sport or class, or total workouts), never a comparison with others or a drop.

#### Scenario: Longest walk
- **WHEN** the person walks 20 minutes and the longest before was 15
- **THEN** the moment shows "Longest walk yet" with 20 min

#### Scenario: A sport
- **WHEN** the person logs 60 minutes of badminton
- **THEN** the moment shows "Badminton" with 60 min

## ADDED Requirements

### Requirement: The reward comes first
Finishing a workout SHALL show the avatar moving to its new step before anything is asked. A tap SHALL skip the movement, and reduced motion SHALL show the end at once. Sound and vibration SHALL follow the switch in Settings.

#### Scenario: A gym session
- **WHEN** the person taps "Finish session"
- **THEN** the workout is saved, the avatar hops to its new step, and "Back home" and "Tune next workout" appear

#### Scenario: A new crown
- **WHEN** the step earns a crown
- **THEN** the crown fills the screen first, then the win and the rest show
