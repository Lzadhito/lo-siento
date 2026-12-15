# local-store Specification

## Purpose
The on-device data store that is the app's only data source: every table from the data model exists locally, and every change is recorded so it can be synced later without any rework.

## Requirements

### Requirement: All data-model tables exist on the device
The store SHALL hold a table for every database table listed in `docs/DATA_MODEL.md`, plus a table of pending changes (the outbox).

#### Scenario: Tables available
- **WHEN** the app starts for the first time
- **THEN** every data-model table can be read and written, and starts empty

### Requirement: Rows are created on the phone
Every new row SHALL receive a unique id generated on the phone, with creation and update times, so it can be created with no server.

#### Scenario: Create a row offline
- **WHEN** a row is created with the network off
- **THEN** it has a unique id, a `created_at` and an `updated_at`, and no `deleted_at`

#### Scenario: Update a row
- **WHEN** an existing row is changed
- **THEN** its `updated_at` moves forward and its `created_at` and id stay the same

### Requirement: Soft delete
Deleting a row SHALL mark it with a `deleted_at` time instead of removing it, and deleted rows SHALL not show up in normal reads.

#### Scenario: Delete a row
- **WHEN** a row is deleted
- **THEN** it keeps its id with `deleted_at` set, and it no longer appears in the lists the user sees

### Requirement: Every write is recorded in the outbox
Every create, update and delete SHALL add exactly one entry to the outbox, saved together with the row change so that either both exist or neither does. Nothing reads or sends the outbox in this checkpoint.

#### Scenario: Create adds an outbox entry
- **WHEN** a row is created
- **THEN** the outbox gains one entry naming the table, the row id and the kind of change

#### Scenario: Failed write leaves no entry
- **WHEN** a write fails partway
- **THEN** neither the row change nor an outbox entry is saved

#### Scenario: Soft delete is recorded
- **WHEN** a row is soft-deleted
- **THEN** the outbox gains an entry for that delete

### Requirement: Screens update live
Screens SHALL show current store data and update automatically when it changes, with no manual refresh.

#### Scenario: Live update
- **WHEN** a row that a visible list depends on is added
- **THEN** the list shows the new row without the user reloading or tapping refresh

### Requirement: Data survives restarts
Stored data SHALL still be there after the app is closed, reloaded or the phone is restarted.

#### Scenario: Reload keeps data
- **WHEN** the user creates a row and reloads the app
- **THEN** the row is still present

### Requirement: Partner caches
The local store SHALL keep partner data in separate tables that are never written through the outbox and are replaced on every fetch.

#### Scenario: Fetch
- **WHEN** a sync runs
- **THEN** the partner tables hold only what the server returned this time
