# PRD: Side Quest (Dito & Wife)

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

## Core problems (all top priority)
1. New to fitness; knows basic form from gym 6 months earlier.
2. Not paying a trainer (final).
3. Wants everyday strength: prevent herniated disc (HNP), carry a child, heart health, offset 9-12 hours of sitting, sleep and vitality.
4. Lose weight together, stay strong during a calorie deficit.
5. Consistency.
6. Doesn't know the exercises, form, load, sets, reps, rest.

## Users
| | Dito | Wife |
|---|---|---|
| Profile | M, 167 cm, 76 kg | F, 153 cm, 65 kg |
| Frequency | 3x/week | 2x/week |
| Sharing | Instagram Story | Private |

**Design for the wife first.** She trains alone and without a companion.

**North Star:** complete weeks per person.

## Required features for the full set (4 Jan; launch on 20 Dec covers the training session)

### Training
| ID | Feature | Done when |
|---|---|---|
| F01 | Today's session | Opening the app immediately shows the correct A/B session, with order, sets, reps, and the reason for each exercise. A missed session does not shift anything into "debt" |
| F02 | One screen per exercise | GIF, machine picture, 2-3 technique points including back position. Works offline |
| F03 | Exercise gallery | At least a GIF + start and end photos, swipeable. Other angles, male/female examples, wrong vs right, and own video come later |
| F04 | Profile per person | Load and seat/pad settings stored separately |
| F05 | Set guide | Log reps, "how many more could you do?", rest timer, target for the next set |
| F06 | Auto load | Calibration, increase, decrease according to `RULES.md` |
| F07 | Machine recognition | Found / not found / "I see a different machine" buttons; status saved |
| F08 | Swap button | No reason asked (FB-014). Offers up to 3 for the same muscle group, or another group (FB-036) |

### Safety
| ID | Feature | Done when |
|---|---|---|
| F09 | Safety brake | Back/knee/leg screening at the start, check before a session, optional soreness check afterward |
| F10 | Knee mode | 0-10 pain scale changes the session according to `RULES.md` |
| F11 | "I'm unsure" | Wife flags an exercise; Dito replies with a text note (video comes later) |

### Food and body weight
| ID | Feature | Done when |
|---|---|---|
| F12 | Daily allowance | Calories and protein per person, from the profile |
| F13 | Log food | Three ways: "my food" in 1 tap, search the local list, free text (AI). AI results can be corrected and saved. Offline: text is saved and estimated once online |
| F14 | Rest of today | Remaining calories/protein + 3-5 options from our own list (not AI). If over: the lightest option, tomorrow back to normal |
| F15 | Warteg mode | Ready-made packs to choose from, tick the side dishes, ordering tips, calories/protein/price |
| F16 | Ready-made food catalog | Minimarket, street food, Padang restaurant, ojol (ride-hailing) food; ~30 starter items with lighter versions |
| F17 | Cheap home menu | Plate-filling guide + cheap menu for the whole family |
| F18 | Weight trend | Weekly average + waist circumference |
| F19 | Low-energy alarm | Trigger according to `RULES.md` |

### Consistency
| ID | Feature | Done when |
|---|---|---|
| F20 | Weekly target | Free days, ±30-minute version, offer of a short session after a missed week |
| F21 | Consistency map | Calendar of complete weeks, streaks, total sessions on the main screen |
| F22 | Own rewards | Free text per milestone (default 4, 8, 12 weeks), ideas are examples only, reminder when reached |
| F23 | Progress beyond the scale | Load chart, baseline questions (carrying a child, sleep, back, climbing stairs). Monthly photos come later if time is short |
| F24 | Partner progress | Cheering reactions; switch owned by each person, default hidden |
| F25 | Session complete | Screen that's nice to screenshot (Dito). Wife: no share button. No body weight or food |

## Not now
- **Coming soon:** full Story card, cross-sport circle, "last seen", poke card, focus of the day, muscle map, first-visit guide, promise/comeback card, calories from photos.
- **Later:** 2-minute sitting break, friend check-in link, variation rotation, free weights, program generator.
- **Next after launch:** gamification (achievements, challenges, reward moment), see `docs/ROADMAP.md`.
- **Far:** fuller gamification beyond cp11, friend accounts, weight module toggle.
- **Very last:** Hevy migration.

## If time runs short, cut in this order
1. Dito's video message
2. Full version of progress beyond the scale
3. Calories from photos
4. Full exercise gallery
5. Full food catalog
6. Full machine gallery
