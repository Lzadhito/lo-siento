# Spec Delta

## Purpose
Keep a private, on-device list of friends and their sports, used for tagging story cards and for picking who to invite.

## ADDED Requirements

### Requirement: Off by default
Each profile SHALL have a "Friend circle" switch in Settings, off by default. While it is off, the Friends page, story card tagging and poke card SHALL NOT be reachable.

#### Scenario: New profile
- **WHEN** a new profile opens Settings
- **THEN** "Friend circle" is off and the avatar menu has no Friends entry

#### Scenario: Turned on
- **WHEN** the person turns "Friend circle" on
- **THEN** the avatar menu shows "Friends"

### Requirement: Friends list
The person SHALL add, edit and remove friends with a display name (required), an optional @handle, and one or more sports (from a short list plus free text). It SHALL work offline.

#### Scenario: Add a friend offline
- **WHEN** the person adds "Rina", handle "rina.runs", sport "Running" with no network
- **THEN** Rina appears in the list right away

#### Scenario: Handle cleanup
- **WHEN** the handle is typed as "@Rina.Runs "
- **THEN** it is saved as "rina.runs"

### Requirement: Owner only
Friends SHALL be readable and writable only by the profile that owns them, in the database. The partner SHALL NOT read them, even while partner sharing is on.

#### Scenario: Partner sharing on
- **WHEN** the partner has sharing on and queries the friends table
- **THEN** no rows of the other profile are returned

### Requirement: Private last seen
The person SHALL mark "saw them at it" for a friend with one tap, which stores today's date for that friend. The week recap SHALL offer marking several friends at once. The list SHALL show it as a soft line such as "seen this week" or "seen in December", never as a count of days away. Last seen SHALL NOT appear on any card or caption.

#### Scenario: One tap
- **WHEN** the person taps "Saw them at it" on Rina
- **THEN** Rina shows "seen this week"

#### Scenario: Never on a card
- **WHEN** a story or poke card is made that tags Rina
- **THEN** neither the image nor the caption mentions when Rina was last seen

### Requirement: Tag suggestions
Friends with a handle SHALL be offered as tags when making a story card, filtered by typed text, and added to the caption as "@handle".

#### Scenario: Tag
- **WHEN** the person types "ri" in the tag field
- **THEN** Rina is suggested, and picking her adds "@rina.runs" to the caption
