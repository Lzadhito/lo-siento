# Spec Delta

## Purpose
Turn the person's own training moments into a shareable image and caption, without leaking body data or anyone else's data.

## ADDED Requirements

### Requirement: One-tap card
A story card SHALL be made in one tap from the finish screen (when "Share button after a session" is on), and from the week recap and a reached milestone (when Friend circle is on). Both switches are off by default. It SHALL be a 9:16 image with a caption, made on the phone, and work offline.

#### Scenario: Both switches off
- **WHEN** both switches are off
- **THEN** no story card button appears anywhere

#### Scenario: Offline after a session
- **WHEN** the person finishes a session with no network and taps Share
- **THEN** a story card image and caption are ready to share

### Requirement: Share or save
The card SHALL be shared through the phone's share sheet with the image and caption. If the phone can't share files, the image SHALL be saved and the caption copied.

#### Scenario: No file sharing
- **WHEN** the browser does not support sharing files
- **THEN** the image downloads and the caption is copied, with a short note saying so

### Requirement: Only safe numbers
A card SHALL show only the person's own training facts: session name, exercises, sets, "N of M this week", total sessions, or the milestone reached. It SHALL NOT show body weight, photos, measurements, waist, food, calories, pain checks, or load in kg unless the person turns on "Show weights" on that card (default off).

#### Scenario: Default card
- **WHEN** a card is made from a session where the person also logged body weight and food today
- **THEN** the card has no body weight, food or kg

### Requirement: No partner data
Cards, captions and tags SHALL NOT use any partner data (partner sessions, partner name, partner reactions), even while partner sharing is on.

#### Scenario: Partner shares
- **WHEN** the partner's sessions are in the phone's partner cache
- **THEN** the week card counts only the person's own sessions and never names the partner

### Requirement: Posting is optional
Not making or sharing a card SHALL NOT change anything: the session still counts, and nothing in the app nudges about unposted sessions.

#### Scenario: Skip
- **WHEN** the person closes the card without sharing
- **THEN** the session, week count and milestones are unchanged and no reminder appears

### Requirement: Editable caption
The caption SHALL be pre-filled with a short casual line, be editable, and accept friend tags.

#### Scenario: Edit
- **WHEN** the person changes the caption to "leg day with @rina.runs next"
- **THEN** that exact text is shared
