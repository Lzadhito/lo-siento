# Spec Delta

## MODIFIED Requirements

### Requirement: Partner progress and cheers
The Partner screen SHALL be replaced by Friends: cheers (emoji) SHALL be sent on a friend's feed session (see `friend-feed`), saved offline and sent with the next sync. The server SHALL reject a cheer on a session the sender can't see. Old `/partner` links SHALL open Friends.

#### Scenario: Cheer
- **WHEN** B taps 👏 on A's feed session
- **THEN** the reaction is saved and A sees it under "Cheers for you" on Friends

#### Scenario: Old link
- **WHEN** someone opens `/partner`
- **THEN** the Friends page opens
