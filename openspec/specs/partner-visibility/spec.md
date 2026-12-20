# partner-visibility Specification

## Purpose

Keep each person's data hidden from their partner by default, enforced by RLS.

## Requirements

### Requirement: Hidden by default, enforced by RLS
A person's training, food, body and check-in rows SHALL be readable by the household partner only while the owner's `share_with_partner` is on (default off), enforced by RLS. Profile rows SHALL never be readable by the partner. Other households SHALL read nothing.

#### Scenario: Toggle off
- **WHEN** A's toggle is off
- **THEN** B's queries for A's rows return nothing

### Requirement: The limit is explained
Next to the "Friends can see my sessions" switch (Settings and Friends), the app SHALL explain that whoever runs the server can read all data.

#### Scenario: Settings
- **WHEN** the person opens Settings
- **THEN** the switch shows with that note
