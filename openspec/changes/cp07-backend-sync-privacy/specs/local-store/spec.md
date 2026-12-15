# local-store Specification

## ADDED Requirements

### Requirement: Partner caches
The local store SHALL keep partner data in separate tables that are never written through the outbox and are replaced on every fetch.

#### Scenario: Fetch
- **WHEN** a sync runs
- **THEN** the partner tables hold only what the server returned this time
