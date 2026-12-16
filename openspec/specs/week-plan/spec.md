# week-plan Specification

## Purpose

TBD - created by archiving change fb006-week-plan. Update Purpose after archive.

## Requirements

### Requirement: Optional week plan
Home SHALL offer an optional week plan where the person picks any days (Monday to Sunday, Asia/Jakarta) they mean to train this week, and can change it any time. The plan SHALL work offline. A session on an unplanned day SHALL count the same as on a planned one.

#### Scenario: Make a plan
- **WHEN** the person taps "Plan your week? (optional)" and picks Saturday and Sunday
- **THEN** the card shows those days, and they are still there after a reload with no network

#### Scenario: Planned day
- **WHEN** today is a planned day
- **THEN** the card says "Today's on your plan"

### Requirement: Looks forward only
The plan card SHALL only show planned days from today on, and SHALL never say anything about planned days that went by.

#### Scenario: Day passes without a session
- **WHEN** a planned day passes with no session
- **THEN** nothing on the card mentions it

### Requirement: Plan is private
A week plan SHALL be readable only by its owner, enforced by RLS, even while the owner shares with their partner.

#### Scenario: Partner while sharing
- **WHEN** the partner queries week plans while the owner shares
- **THEN** no rows of the owner come back
