# household-login Specification

## Purpose

Sign in the household's people with an allowlist, and keep each phone's data with its account.

## Requirements

### Requirement: Google login, allowlist only
Login SHALL be Google only. Only emails on the allowlist SHALL be able to create a user, and the household SHALL come from the allowlist, never from the client.

#### Scenario: Stranger
- **WHEN** an email not on the allowlist signs in for the first time
- **THEN** no user is created

### Requirement: One local database per account
Each account SHALL have its own local database. The first login SHALL move the data already on the phone into it, linked to the account. Signing out SHALL delete that account's local database, only after everything is sent unless the person confirms.

#### Scenario: First login
- **WHEN** someone with a local profile signs in for the first time
- **THEN** their profile and rows are in the account's database and the old one is gone
