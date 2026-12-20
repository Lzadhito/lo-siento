# friend-accounts Specification

## Purpose

Let people add friends who have their own accounts, with both sides agreeing and either side able to leave.

## Requirements

### Requirement: Invite by email
A signed-in person SHALL invite a friend by typing their email on the Friends page, with a connection. The invite SHALL expire after 14 days, be cancellable by the inviter, and SHALL NOT reveal to the inviter whether that email already has an account. A person SHALL have at most 20 open invites.

#### Scenario: Invite a new person
- **WHEN** the person invites "friend@example.com", who has no account
- **THEN** that email can sign up for 14 days, and an outgoing request shows as "Invited"

#### Scenario: Invite an existing user
- **WHEN** the invited email already has an account
- **THEN** that user sees a friend request on their Friends page

### Requirement: Both sides accept
A friendship SHALL become active only when the invited person accepts (needs a connection). Until then nobody sees anything of the other. Declining SHALL be silent to the inviter (the request just stays "Invited" until it expires).

#### Scenario: Accept
- **WHEN** the invited person taps Accept
- **THEN** both see each other in their friends list

### Requirement: Unfriend
Either friend SHALL be able to unfriend at any time. It SHALL remove access both ways in the database at once, and the cached feed items of that friend SHALL be deleted from the phone at the next sync.

#### Scenario: Unfriend
- **WHEN** A unfriends B
- **THEN** B's queries return nothing of A, and A's phone drops B's feed items

### Requirement: Share switch off by default
Each profile SHALL have "Friends can see my sessions", off by default, enforced in the database. Friends list membership alone SHALL NOT expose any session.

#### Scenario: New friend, switch off
- **WHEN** A and B are friends and A's switch is off
- **THEN** B's feed shows nothing from A

### Requirement: Friends never reach the partner
A friend SHALL only see a person's display name and what `friend-feed` allows. The friends list, feed and pokes SHALL NOT expose the person's household, partner, or partner data, even while partner sharing is on.

#### Scenario: Partner shares with the household
- **WHEN** A's partner shares with A, and B is A's friend
- **THEN** B can't read any of the partner's rows or learn the partner's name
