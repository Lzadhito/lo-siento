# friend-feed Specification

## Purpose

Show friends' finished sessions in a safe, judgment-free feed and let friends cheer them.

## Requirements

### Requirement: Safe facts only
The feed SHALL show, per finished session of a friend who shares: friend name, session name, finish time, number of exercises and number of sets, for the last 14 days. It SHALL NOT expose weights, set details, swaps, pain checks, doubts, body data, food, check-ins, rewards or photos. This SHALL hold in the database, not only in the UI.

#### Scenario: Friend reads raw tables
- **WHEN** B queries A's `workout_sessions` or `set_logs` directly while A shares with friends
- **THEN** no rows are returned; only the feed function returns A's safe facts

### Requirement: No ranking or judgment
The feed SHALL be ordered by time only. It SHALL NOT show counts per friend, rankings, streaks, or anything about who hasn't trained.

#### Scenario: Quiet friend
- **WHEN** a friend has no sessions in 14 days
- **THEN** they simply don't appear in the feed, with no message about it

### Requirement: Cheers on friend sessions
A person SHALL cheer a friend's feed item with the existing emoji set. The server SHALL reject a cheer on a session the sender can't see. Received cheers show in the same "Cheers for you" list as partner cheers.

#### Scenario: Cheer offline
- **WHEN** B cheers A's session with no network
- **THEN** the cheer shows right away and is sent when the phone is back online

### Requirement: Offline cache
The feed and friends list SHALL be cached on the phone and readable offline. Items of a friend who stopped sharing or unfriended SHALL be removed from the cache at the next fetch.

#### Scenario: Stop sharing
- **WHEN** A turns sharing off and B's phone fetches
- **THEN** A's items disappear from B's phone

### Requirement: Activity on a friend's profile
A friend's profile SHALL show their feed items (the same facts, last 14 days) whether or not they share progress. It SHALL say neutrally when there are none.

#### Scenario: Sessions shared, progress not
- **WHEN** a friend shares sessions but not progress and their profile is opened
- **THEN** their recent activity shows, with one line that lifting progress isn't shared
