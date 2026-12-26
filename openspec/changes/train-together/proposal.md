# Proposal

## Why
Friends exist in the app, but nothing happens between them.
- **It is hidden and one-way.** Friends sit behind the avatar menu. A cheer lands as a loose emoji, with no name and no way to answer.
- **It leaves people out.** Only gym sessions reach friends. A class doesn't, and neither would a walk (`small-wins`, FB-048).
- **There is nothing to do together.** A poke says "join me?" but can't be answered, and no goal belongs to the group.

## What Changes
Everything is one tap. No chat, no typing, no ranking. Three steps, each useful on its own and shipped as its own PR.

### Step 1: High fives
1. A friend finishes a workout and their hand is up on your Home: "Sam finished a workout ✋". Tap it. When Sam taps back, both get a small clap animation. A high five needs two hands, so every cheer invites an answer.
2. Classes, and walks if `small-wins` is built, reach friends too. A walk looks as good as a gym session, and its minutes are not shown.
3. Cheers show who sent them. The four existing emoji stay.

### Step 2: "Moving today?"
4. The poke becomes a question: 🏋️ Gym, 🚶 Walk or ✨ Anything. The answer is one tap: "I'm in", "Later today" or "Next time". No answer shows nothing.
5. When two friends both work out on the same day, wherever they are, it's a **Together day** and both get a small celebration. With `small-wins`, it's a bonus sticker.

### Step 3: Crew picture
6. A crew is 2 to 6 people, with an emoji as its badge. Joining is the person's own choice.
7. The crew uncovers a hidden picture. Each workout day uncovers one tile, up to that person's own weekly target, so someone who aims for 2 a week matters as much as someone who aims for 5. A tile from a Together day turns gold.
8. A picture has no deadline. An unfinished one just continues next week. When it's done, everyone celebrates, it goes in the crew album, and the crew taps a treat to do together from a fixed list, such as a movie night or a picnic.

## Capabilities
### New Capabilities
- `crew`: crews, the shared picture, the album and the treat vote.
### Modified Capabilities
- `friend-feed`: classes and walks, high fives, a card on Home.
- `friend-poke`: the question, its answers and Together days.

## Impact
- `src/domain/friends/`, `src/features/friends/`, Home, sync and Dexie, `docs/RULES.md`, `docs/DATA_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/LAUNCH.md`.
- One migration per step. Each is applied to the live database only on the owner's go.
- Works without `small-wins`, and fits with it. Neither has to go first.
- **Needs phone notifications to work well.** Without them, a high five waits until the friend opens the app. The code exists; the server keys and functions are still to be set up (`docs/LAUNCH.md`).
- Out of scope: chat, comments, free text, leaderboards, streaks, seeing a friend's workout live, invite links.
