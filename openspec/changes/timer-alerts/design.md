# Design

- **On screen: Web Audio, booked ahead.** The chime is placed on the audio clock when the timer starts. Web Audio takes no audio focus, so music keeps playing.
- **Off screen: an `<audio>` element with an 8-second alarm.** Over 5 seconds, Chrome on Android asks for full audio focus, which pauses the other app. It is unlocked by a muted play on the tap that starts the timer.
- **Vibration: `navigator.vibrate` on screen, a notification off screen.** Browsers ignore vibration calls from a hidden page. iPhones have no vibration call at all, so there it is the chime only.
- **Screen kept on during a rest, not during a walk.** A rest is a minute; a walk is up to 30, often in a pocket.
- **Late is silent.** When the phone slept past the end and the person is already back, nothing rings.
- **The notification brings the app back without loading it again**, so the workout keeps its place.
- **Alerts live outside the screens**, so a walk still rings while the person looks at Home.
