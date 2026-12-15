# partner-visibility Specification

## Purpose

Share only what each person chooses with their partner, enforced in the database, hidden by default.

## Requirements

### Requirement: Hidden by default, enforced by RLS
A person's training, food, body and check-in rows SHALL be readable by the household partner only while the owner's `share_with_partner` is on (default off), enforced by RLS. Profile rows SHALL never be readable by the partner. Other households SHALL read nothing.

#### Scenario: Toggle off
- **WHEN** A's toggle is off
- **THEN** B's queries for A's rows return nothing

### Requirement: Removed from the partner's phone
When the partner stops sharing, their cached data SHALL be deleted from this phone at the next sync.

#### Scenario: Stops sharing
- **WHEN** a sync sees the partner's toggle is off
- **THEN** their sessions are removed from the local cache

### Requirement: The limit is explained
Settings SHALL explain next to the toggle that whoever runs the server can read all data.

#### Scenario: Settings
- **WHEN** the person opens Settings
- **THEN** the toggle shows with that note
