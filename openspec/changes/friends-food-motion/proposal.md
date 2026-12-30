# Proposal

## Why
FB-087: "How about animations in another page?", after the workout page (FB-086). Friends and Food were picked first: Friends because it is about reaching someone, Food because a logged meal changes a number that is easy to miss.

## What Changes
**Friends**
- High five: a hand flies to the friend's picture and lands with confetti; the picture hops and "Sent" stamps in.
- Poke: a finger jabs the picture twice, and "Poked!" stamps in.
- High five back: the two hands meet, now with confetti.
- Race: opening it walks both avatars to their place while the bars fill. The first to the castle gets confetti.
- The tab's pill slides, the page follows from that side, and cards rise in when they first come into view.

**Food**
- A logged meal flies to "Left today", the number rolls to its new value, and the meal drops into the list with a flash.
- Removing one rolls the number back and closes the gap.
- "Waiting for an estimate" gets three calm dots. Grams roll with − and +.

## Rules
- The tap does its work first; nothing waits for a movement or can catch a tap. Reduced motion turns all of it off.
- Food moves the same way for every amount: no confetti, color or sound for eating less or more (no judgment).
- A poke squashes and springs back, never a shake.

## Left out on purpose
Settings and forms stay still. Home and Today are not part of this. No new sounds.

## Impact
- `src/features/friends/*`, `src/features/food/*`, `styles.css`. `motion.ts` moves from `session/` to a shared place. No new package, no database change.
