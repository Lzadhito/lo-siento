# Proposal

## Why
FB-070: "Add a sound & vibration when the timer is up". The rest bar just disappears at zero, so the person has to keep looking at the phone.

## What Changes
- A chime and a vibration when the rest between sets is over, and when each part of a walk is (brisk, cool down, done).
- On screen, the chime plays over the person's music and does not pause it.
- Off screen, an 8-second alarm pauses whatever else is playing (Dito: "It should work even when I'm out of the app, making me stop playing other apps").
- The screen stays on during a rest.
- With the app off screen, a notification buzzes. The rest bar asks for that once.
- One switch in Settings, "Timer sound and vibration", on by default, for this phone.

## Out of scope
- Covering another app, or stopping one that ignores audio focus: a web app can't.
- A guarantee for long walk parts: Android may freeze a background browser after about 5 minutes.
- Changing the rest length, or picking a sound.

## Capabilities
### New Capabilities
- `timer-alerts`: when a timer rings, and how.

## Impact
- `src/features/timer/`, the rest bar, the walk timer, Settings, `public/push-sw.js`. No migration, no server.
