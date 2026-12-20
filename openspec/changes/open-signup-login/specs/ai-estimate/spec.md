## MODIFIED Requirements

### Requirement: Server-only estimate
The estimate SHALL be made only by the `estimate-food` Edge Function, which checks login, enforces a daily per-person limit and a daily limit for the whole app, sends only the food text and the reference list to the model, asks for JSON matching a schema and re-validates the answer with Zod. The model key SHALL stay a server secret.

#### Scenario: Not signed in
- **WHEN** the function is called without a login
- **THEN** it answers 401 and calls no model

#### Scenario: Limit reached
- **WHEN** a person has used today's calls
- **THEN** the function answers 429 and the entry stays pending

#### Scenario: App-wide limit reached
- **WHEN** everyone together has used today's app-wide calls
- **THEN** the function answers 429 for everyone, calls no model, and entries stay pending until the next day
