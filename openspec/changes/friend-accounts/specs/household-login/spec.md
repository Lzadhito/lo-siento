# Spec Delta

## MODIFIED Requirements

### Requirement: Google login, allowlist only
Login SHALL be Google only. Only emails on the allowlist, or emails with an unexpired friend invite, SHALL be able to create a user. An allowlisted user's household SHALL come from the allowlist; an invited user SHALL get a new household of their own. The household SHALL never come from the client.

#### Scenario: Stranger
- **WHEN** an email not on the allowlist and with no open invite signs in for the first time
- **THEN** no user is created

#### Scenario: Invited friend
- **WHEN** an email with an unexpired invite signs in for the first time
- **THEN** a user is created in a new household with only them in it
