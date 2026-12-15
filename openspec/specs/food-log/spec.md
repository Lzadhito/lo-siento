# food-log Specification

## Purpose

Log food quickly and offline: from the list, saved foods, or free text that waits for an estimate.

## Requirements

### Requirement: Three local ways to log
The person SHALL be able to log food by tapping a "my food" item, by searching the local list and tapping a result, or by typing free text. All three SHALL work offline and save to Dexie with an outbox entry.

#### Scenario: My food in one tap
- **WHEN** the person taps a my-food chip
- **THEN** an entry is saved for now with that item's kcal and protein, and its use count goes up

#### Scenario: Search
- **WHEN** the person types "tem" and taps "Tempe goreng"
- **THEN** an entry is saved with source `catalog`

### Requirement: Free text without numbers waits for an estimate
Free text without kcal SHALL be saved with status `pending` and no numbers, and SHALL be shown as waiting for an estimate. Free text with typed kcal (and optional protein) SHALL be saved as `manual` with status `ok`.

#### Scenario: Offline free text
- **WHEN** the person types "nasi uduk" with no numbers
- **THEN** the entry is saved as pending and today's totals say 1 entry is waiting

### Requirement: Save as my food
Any entry with numbers SHALL be savable as a my-food item, which then appears as a one-tap chip, most used first.

#### Scenario: Save typed entry
- **WHEN** the person saves a manual entry as my food
- **THEN** a chip with its name appears on the food screen

### Requirement: Remove an entry
The person SHALL be able to remove an entry; it is soft-deleted.

#### Scenario: Remove
- **WHEN** the person removes an entry
- **THEN** it disappears from today and the totals update

### Requirement: Unsourced numbers are marked
Catalog items with `verified: false` SHALL be shown with an "estimate" label.

#### Scenario: Starter list
- **WHEN** a search result is unverified
- **THEN** it shows the estimate label

### Requirement: Pending entries get estimated
Pending free-text entries SHALL be estimated once the phone is online and signed in; a failed estimate SHALL leave the entry pending. An estimate SHALL be correctable, which marks it corrected, and savable as my food.

#### Scenario: Back online
- **WHEN** the phone comes back online with a pending entry
- **THEN** the entry becomes an AI estimate after the sync
