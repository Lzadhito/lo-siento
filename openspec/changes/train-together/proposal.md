# Proposal

## Why
Friends exist in the app, but nothing happens between them.
- **It is hidden and one-way.** Friends sit behind the avatar menu. A cheer lands as a loose emoji, with no name and no way to answer.
- **It leaves people out.** Only gym sessions reach friends. A class doesn't, and neither would a walk (`small-wins`, FB-048).
- **There is nothing to do together.** A poke says "join me?" but can't be answered, and no goal belongs to the group.

## What Changes
Everything is one tap. No chat, no typing, no ranking. Three steps, each useful on its own and shipped as its own PR.

### Step 1: Friends tab and high fives
1. **Friends gets its own button in a bar at the bottom**, next to Journey (Home and Food), and leaves the avatar menu. A small dot shows when someone waits for your answer. What needs an answer comes first on the page, then the feed and your friends; inviting and sharing sit at the bottom.
2. A friend finishes a workout and their hand is up on your Home: "Sam finished a workout ✋". Tap it. When Sam taps back, both get a small clap animation. A high five needs two hands, so every cheer invites an answer.
3. Classes, and walks if `small-wins` is built, reach friends too. A walk looks as good as a gym session, and its minutes are not shown.
4. Cheers show who sent them. The four existing emoji stay.

### Step 2: "Moving today?"
5. The poke becomes a question: 🏋️ Gym, 🚶 Walk or ✨ Anything. The answer is one tap: "I'm in", "Later today" or "Next time". No answer shows nothing.
6. When two friends both work out on the same day, wherever they are, it's a **Together day** and both get a small celebration. It shows in the same reward moment as everything else, so a workout still ends in one celebration.

### Step 3: Crew path
7. A crew is 2 to 6 people, with an emoji as its badge. Joining is the person's own choice.
8. The crew walks one shared path, in the same style as the personal quest path in `small-wins`. Each workout day moves the crew one step, up to that person's own weekly target, so someone who aims for 2 a week matters as much as someone who aims for 5. A Together day moves the crew one extra step.
9. The crew has one marker, not one per person, so nobody is ahead or behind. There is no deadline: an unfinished path just continues. At the end everyone celebrates and taps a treat to do together from a fixed list, such as a movie night or a picnic.

## Capabilities
### New Capabilities
- `crew`: crews, the shared path and the treat vote.
### Modified Capabilities
- `app-shell`: the Friends tab, its dot, and the avatar menu without Friends.
- `friend-feed`: classes and walks, high fives, a card on Home.
- `friend-poke`: the question, its answers and Together days.

## Impact
- `src/domain/friends/`, `src/features/friends/`, Home, sync and Dexie, `docs/RULES.md`, `docs/DATA_MODEL.md`, `docs/ARCHITECTURE.md`, `docs/LAUNCH.md`.
- One migration per step. Each is applied to the live database only on the owner's go.
- Fits `small-wins` and changes nothing in it: a walk counts here when it counts there (15 minutes), and the personal quest path stays personal. Steps 1 and 2 don't need it. Step 3 reuses its path drawing, so it is best built after it.
- **Needs phone notifications to work well.** Without them, a high five waits until the friend opens the app. The code exists; the server keys and functions are still to be set up (`docs/LAUNCH.md`).
- Out of scope: chat, comments, free text, leaderboards, streaks, seeing a friend's workout live, invite links.
