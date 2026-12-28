# Spec Delta

## Purpose
Count the time for moves done by time, so nobody counts in their head.

## ADDED Requirements

### Requirement: Countdown for timed moves
Every set, core hold, stretch, warm-up and cardio with a target in time SHALL have a button that starts a countdown, also without signal. Sets, holds and stretches SHALL start with 5 seconds to get ready. A move done on each side SHALL run both sides with 5 seconds to switch. Moves counted in reps SHALL NOT have the button. Only one countdown or rest SHALL run at a time.

#### Scenario: One-sided carry
- **WHEN** the person starts a suitcase carry of 20 seconds per side
- **THEN** it runs 5 s ready, 20 s, 5 s to switch, 20 s

#### Scenario: Core move in reps
- **WHEN** the core section shows the dead bug
- **THEN** it has no timer button

### Requirement: The end logs the set
When the countdown of a set ends, the app SHALL log the set with the seconds of one side and start the rest. Ending it early SHALL log the seconds done. Cancelling SHALL log nothing. A set checked by hand SHALL end the countdown and be logged once.

#### Scenario: Time's up
- **WHEN** a 30 second farmer carry ends
- **THEN** a set of 30 seconds is logged and the rest starts

#### Scenario: Put down early
- **WHEN** the person taps Done after 12 seconds
- **THEN** a set of 12 seconds is logged

### Requirement: Sound
With timer alerts on, the start of a move SHALL give one short beep and the end of each side the full alert.

#### Scenario: Ready is over
- **WHEN** the 5 seconds to get ready end with the app on screen
- **THEN** the phone beeps once
