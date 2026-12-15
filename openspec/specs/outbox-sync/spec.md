# outbox-sync Specification

## Purpose

TBD - created by archiving change cp07-backend-sync-privacy. Update Purpose after archive.

## Requirements

### Requirement: Send the outbox
When signed in and online, the app SHALL send outbox entries on open, on return to the foreground and when the network comes back, keeping only the latest change per row, and SHALL remove entries only after the server accepted them.

#### Scenario: Offline
- **WHEN** the server can't be reached
- **THEN** every entry stays in the outbox for the next try

### Requirement: Latest change wins
The server SHALL ignore an update whose `updated_at` is older than the stored row's.

#### Scenario: Late write
- **WHEN** an older change arrives after a newer one
- **THEN** the newer one stays
