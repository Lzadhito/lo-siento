# friend-accounts Specification

## Purpose

Let people add friends who have their own accounts, with both sides agreeing and either side able to leave.

## Requirements

### Requirement: Both sides accept
A friendship SHALL become active only when the other person accepts (needs a connection). Until then nobody sees more of the other than the name and avatar. Rejecting SHALL be silent: the sender keeps seeing "Requested".

#### Scenario: Accept
- **WHEN** the person taps Accept
- **THEN** both see each other in their friends list

### Requirement: Friends never reach the partner
A friend SHALL only see a person's display name and what `friend-feed` allows. The friends list, feed and pokes SHALL NOT expose the person's household, partner, or partner data, even while partner sharing is on.

#### Scenario: Partner shares with the household
- **WHEN** A's partner shares with A, and B is A's friend
- **THEN** B can't read any of the partner's rows or learn the partner's name

### Requirement: Find people by name
A signed-in person SHALL find others by typing at least 2 letters of their name, with a connection. A result SHALL show the name and avatar only, at most 20 people.

#### Scenario: Search
- **WHEN** the person types "bo"
- **THEN** people with "bo" in their name show, each with Follow, Requested, Accept and Reject, or Friends

### Requirement: Follow
Following SHALL send a request, which the sender can take back. A person SHALL have at most 50 open requests. Following someone who already asked SHALL make both friends.

#### Scenario: Asking again after a rejection
- **WHEN** a request was rejected in the last 30 days and the sender asks again
- **THEN** the sender sees "Requested" and the other person gets nothing

### Requirement: Unfollow
Either friend SHALL be able to unfollow at any time. It SHALL end access both ways in the database at once, and the cached feed items SHALL leave the phone at the next sync.

#### Scenario: Unfollow
- **WHEN** A unfollows B
- **THEN** B's queries return nothing of A, and A's phone drops B's feed items

### Requirement: Session sharing in Profile
Each profile SHALL have "Friends can see my sessions" in Profile, enforced in the database. It SHALL start on for new profiles and SHALL stay as it was for profiles made before this change. It SHALL only ever reach accepted friends.

#### Scenario: Older profile with sharing off
- **WHEN** the person has friends and opens Friends
- **THEN** one line says friends can't see their sessions, with a link to change it
