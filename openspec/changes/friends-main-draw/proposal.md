# Proposal

## Why
Leveling and friendship are what this app is about (owner, 29 Dec), but friends are a plain list. Nothing makes someone open the tab, a quiet friend is never noticed, and there is nothing to compete on.

Screens the owner approved on 29 Dec: https://claude.ai/artifact/FLkzAcfbB6BazQ4HE2GFB6

## What Changes
Three steps, each its own PR.

### Step 1: Feed and poke
1. The Activity tab becomes **Feed**: slim, wide cards to scroll, each with the friend's picture and one button. A workout that raised a strength level says so ("Bo's legs reached level 4").
2. A friend who has been quiet for 4 days or more shows up in the feed with the number of days and a **Poke** button.
3. The poked friend sees "Nia poked you! Up for a workout?" with one-tap answers, and never the number of days.
4. A day a friend and I both trained gets its own card.

### Step 2: Invite
5. Pick friends, gym, walk or anything, a day and a part of the day. They answer with one tap, and the plan shows for everyone who said yes.

### Step 3: Race
6. Challenge a friend you pick to a goal you both agree on ("first to 5 workouts"). It starts when they say yes, and they can suggest another goal. One workout a day counts.

## Rules this changes (owner's OK, 29 Dec)
- **Time away** may be shown to friends as "quiet for N days", only in the feed, only from people who share sessions, with a switch to turn it off. The person themselves is never told a number.
- **Competition** is allowed between people who both agreed to that race. There is still no ranking of all friends.

Everything else in CLAUDE.md rule 3 stays: no streaks, no "missed", no red, no guilt.

## Impact
- `friend-feed`, `friend-poke`; new `friend-invite`, `friend-race`.
- One migration per step, applied to the live database **before** its app version is merged.
- Phone notifications are not set up on the live server (`docs/LAUNCH.md`). Until they are, a poke waits until the friend opens the app.
- `train-together` step 3 (crew path) is not part of this.
- Out of scope: chat, comments, photos, showing that two of my friends know each other.
