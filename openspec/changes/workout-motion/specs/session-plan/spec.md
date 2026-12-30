## ADDED Requirements

### Requirement: Motion on the workout page
The workout page SHALL answer a logged set, a changed number, a rest, a countdown and a finished section with movement. Movement SHALL never delay an action or catch a tap, and reduced motion SHALL turn it off.

#### Scenario: Quick taps
- **WHEN** the person logs a set and taps the next control while the first movement is still playing
- **THEN** both taps count at once

#### Scenario: Rest skipped
- **WHEN** the person taps "Skip rest"
- **THEN** what is under the rest bar can be tapped right away, while the bar slides out

#### Scenario: Reduced motion
- **WHEN** the phone asks for reduced motion
- **THEN** the page changes state with no movement
