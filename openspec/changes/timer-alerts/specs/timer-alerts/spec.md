# Spec Delta

## Purpose
Tell the person a timer is up without them watching the phone.

## ADDED Requirements

### Requirement: A timer that ends rings
When a rest between sets ends, and when each part of a walk ends, the app SHALL play a chime and vibrate, also without signal. With the app on screen, the chime SHALL NOT pause other apps' music. A rest that was skipped, replaced or ended by the last set SHALL NOT ring.

#### Scenario: Rest is over
- **WHEN** 60 seconds pass after a set with the app on screen
- **THEN** the phone chimes and vibrates once

#### Scenario: Skipped
- **WHEN** the person taps Skip rest
- **THEN** nothing rings

#### Scenario: Back after the end
- **WHEN** the phone slept past the end of the rest and the person opens the app
- **THEN** nothing rings

### Requirement: Off screen
With the app off screen, a timer that ends SHALL play an alarm longer than 5 seconds, so that another app's sound pauses; it SHALL stop when the person returns. The rest bar SHALL ask once whether to alert outside the app. When allowed, a timer that ends with the app off screen SHALL show a notification, and tapping it SHALL return to the app without loading it again. The screen SHALL stay on during a rest.

#### Scenario: Watching a video
- **WHEN** a video app is in front and the rest ends while the browser still runs
- **THEN** the alarm rings and the video's sound pauses

#### Scenario: Another app is open
- **WHEN** notifications are allowed, another app is open and the rest ends while the browser still runs
- **THEN** a "Rest is over" notification shows

### Requirement: Off switch
Settings SHALL have a "Timer sound and vibration" switch, on by default and kept on this phone. Turning it on SHALL play the alert once.

#### Scenario: Turned off
- **WHEN** the switch is off and a rest ends
- **THEN** there is no sound, vibration or notification
