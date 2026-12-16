# data-export Delta

## ADDED Requirements

### Requirement: Download my data
Settings SHALL offer "Download my data", which saves a JSON file of the person's own live rows from the phone, with the app name, a format number and the export time. It SHALL work offline.

#### Scenario: Download offline
- **WHEN** the person taps "Download my data" with no network
- **THEN** a file named `lo-siento-YYYY-MM-DD.json` is saved with their profile and their data

### Requirement: Only my data
The file SHALL NOT include the partner caches, the outbox, deleted rows or any other profile's rows.

#### Scenario: Two profiles on one phone
- **WHEN** another profile has rows on the same phone
- **THEN** none of them are in the file
