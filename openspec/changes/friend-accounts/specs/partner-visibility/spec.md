# Spec Delta

## MODIFIED Requirements

### Requirement: The limit is explained
Next to the "Friends can see my sessions" switch (Settings and Friends), the app SHALL explain that whoever runs the server can read all data.

#### Scenario: Settings
- **WHEN** the person opens Settings
- **THEN** the switch shows with that note

## REMOVED Requirements

### Requirement: Removed from the partner's phone
**Reason**: Nobody shares a household any more (Dito, 19 Dec), so there is no partner cache on the phone.
**Migration**: The friend caches follow the same rule (`friend-feed` "Offline cache"). The local partner tables are dropped in the Dexie v4 upgrade.
