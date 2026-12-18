# Spec Delta

## Purpose
Invite a friend to move, with a friendly card that never guilts them.

## ADDED Requirements

### Requirement: Poke any time
With Friend circle on, each friend SHALL have a "Poke" action available at any time, with no waiting period or threshold. It SHALL make a story card with an inviting line and the friend tagged when they have a handle.

#### Scenario: Poke
- **WHEN** the person taps Poke on Rina
- **THEN** a card with an inviting line and "@rina.runs" in the caption is ready to share

### Requirement: Inviting tone only
Poke lines SHALL come from a fixed list of inviting lines. They SHALL NOT mention how long the friend has been away, last seen, missed sessions, or the friend's body, and SHALL NOT use words such as "lazy", "skip", "missing" or "excuse".

#### Scenario: Seen long ago
- **WHEN** Rina was last seen months ago and the person pokes her
- **THEN** the line is an invitation like "Gym this week? Come along" and mentions no time

### Requirement: The app never contacts friends
The app SHALL NOT send anything to a friend by itself. Poking only opens the person's share sheet.

#### Scenario: Poke offline
- **WHEN** the person pokes with no network
- **THEN** the share sheet opens (or the image is saved) and nothing is sent by the app
