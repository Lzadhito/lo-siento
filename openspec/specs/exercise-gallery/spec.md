# exercise-gallery Specification

## Purpose

Show how each exercise looks with swipeable, offline-precached photos from a free source.

## Requirements

### Requirement: Swipeable gallery
"See other angles" on the exercise screen SHALL open a swipeable gallery with a start and an end photo of the exercise, with a credit line for the photo source. An exercise with no photo SHALL show placeholder slots instead.

#### Scenario: Open gallery
- **WHEN** the person taps "See other angles" on an exercise with photos
- **THEN** the start and end photos show, swipeable, and they load offline

#### Scenario: No photo yet
- **WHEN** the exercise has no matching photo
- **THEN** the slots say the photo is coming soon

### Requirement: Moving photo
The exercise screen SHALL show the exercise's start and end photos alternating in a loop. With reduced motion on, it SHALL show the start photo only.

#### Scenario: Exercise with photos
- **WHEN** an exercise with photos is on screen
- **THEN** the start and end photos alternate, and no placeholder shows

### Requirement: Photo source
Every program exercise and replacement SHALL have a media entry: a photo pair from a source that allows public use, our own pair of drawings credited as drawings, or none. A picture that shows a different movement SHALL NOT be used. All pictures SHALL be precached for offline use.

#### Scenario: Offline at the gym
- **WHEN** the app was opened once online and the phone has no signal
- **THEN** every exercise photo loads from the cache
