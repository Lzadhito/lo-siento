# Spec Delta

## Purpose

Defines how the app stores and queues data on the device, so the UI works from local data and every write is ready to sync later.

## ADDED Requirements

### Requirement: Rows follow common conventions
Every stored row SHALL have an `id` created on the device as a UUID, plus `created_at`, `updated_at` and `deleted_at`.

#### Scenario: New row
- **WHEN** a row is saved through the data layer
- **THEN** it has a UUID `id`, `created_at` equals `updated_at`, and `deleted_at` is empty

#### Scenario: Update
- **WHEN** an existing row is saved again
- **THEN** `updated_at` increases and `created_at` and `id` stay the same

### Requirement: Deletes are soft
Deleting a row SHALL set `deleted_at` instead of removing it, and normal reads SHALL hide soft-deleted rows.

#### Scenario: Delete then read
- **WHEN** a row is deleted and the table is read
- **THEN** the row is not returned, and the stored row still exists with `deleted_at` set

### Requirement: Each write is queued
A save or delete SHALL write the row and an outbox entry in one transaction, and SHALL be visible to reads at once with no network.

#### Scenario: Offline save
- **GIVEN** the device is offline
- **WHEN** a row is saved
- **THEN** the row is readable and exactly one outbox entry names that table, row and operation

#### Scenario: Atomic failure
- **WHEN** the outbox write fails
- **THEN** the row is not saved either

### Requirement: Data is separated per account
The app SHALL keep a separate local database for each account id, and SHALL delete the local database of an account when it logs out.

#### Scenario: Two accounts on one phone
- **GIVEN** account A saved rows
- **WHEN** account B opens the app on the same phone
- **THEN** B cannot read A's rows

#### Scenario: Logout
- **WHEN** an account logs out
- **THEN** its local database and outbox are removed

### Requirement: Screens read local data reactively
The UI SHALL read from the local database, never from the network, and SHALL update when local rows change.

#### Scenario: Row saved
- **GIVEN** a screen is showing a list of rows
- **WHEN** a row is saved through the data layer
- **THEN** the list updates without a reload and without any network call
