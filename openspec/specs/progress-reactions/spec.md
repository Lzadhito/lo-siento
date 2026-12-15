# progress-reactions Specification

## Purpose

TBD - created by archiving change cp07-backend-sync-privacy. Update Purpose after archive.

## Requirements

### Requirement: Partner progress and cheers
The Partner screen SHALL show the partner's sessions this week only while they share, and allow a cheer (emoji) on a visible session. The server SHALL reject a cheer on a session the sender can't see.

#### Scenario: Cheer
- **WHEN** B taps 👏 on A's shared session
- **THEN** the reaction is saved and A sees it under "Cheers for you"
