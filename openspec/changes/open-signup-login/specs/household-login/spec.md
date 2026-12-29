## REMOVED Requirements

### Requirement: Google login, allowlist only
**Reason**: Side Quest is public now; Dito chose open sign-up on 19 Dec 2026.
**Migration**: Replaced by "Google login, open sign-up" and "Private space per account". The `allowed_emails` table stays unused and can be dropped later.

## ADDED Requirements

### Requirement: Google login, open sign-up
Login SHALL be Google only. Any Google account SHALL be able to create a user.

#### Scenario: Stranger
- **WHEN** an email nobody added signs in for the first time
- **THEN** a user is created and signed in

### Requirement: Private space per account
Each new account SHALL get its own household, made on the server, holding only that account. The household SHALL never come from the client, and no two accounts SHALL share one.

#### Scenario: Two strangers
- **WHEN** two new accounts sign up
- **THEN** each is in a different household and neither can read the other's rows

#### Scenario: Client tries to pick a household
- **WHEN** a client sends a profile with another household's id
- **THEN** the server ignores it and keeps the account's own household

### Requirement: Restore own data on sign-in
On sign-in, the app SHALL pull the account's own personal rows from the server into the phone, including soft-deleted ones, keeping the newer copy of each row by `updated_at`. It SHALL then keep pulling them on every sync.

#### Scenario: New phone
- **WHEN** a person with sessions, food logs and weight on the server signs in on an empty phone
- **THEN** after the first sync those rows show in the app

#### Scenario: Guest data on the phone
- **WHEN** a person used the app without an account and then signs in to an account that already has a profile
- **THEN** the person picks which to use when both have logged data (change choose-saved-data); otherwise the account opens

### Requirement: Delete account
Settings SHALL offer "Delete my account". After a confirm step, the server SHALL delete the account's rows, photos and user, and the phone SHALL then delete its local database.

#### Scenario: Delete
- **WHEN** a signed-in person confirms delete
- **THEN** signing in again with the same Google account starts a brand new empty account
