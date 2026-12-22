# Features after 4 Jan

> **Mobile only, for now.** Side Quest is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

**Do not build before M0-M6 are done.** Written so that data and structure decisions don't block the way.

## Coming soon
| ID | Feature | Behavior |
|---|---|---|
| F26 | Story card | Session progress, week recap, or milestone becomes an image + caption in one tap |
| F27 | Cross-sport circle | List of @friends with their sport, becomes mention suggestions |
| F28 | Sport "last seen" | Mark with one tap, or all at once during the week recap |
| F29 | Poke card | Pick a friend, create a Story card with an inviting tone; any time, no time threshold |
| F30 | Reward moment | Session 10/25/50, 4/8/12 complete weeks, load record. **Moved up to cp11 gamification, first after launch (see `docs/ROADMAP.md`)** |
| F31 | Focus of the day | Manual templates: legs, chest+biceps, back+triceps, cardio; warm-up and core stay; counted toward the complete week |
| F32 | Weekly muscle map | Body parts already trained; suggestions, not requirements |
| F33 | First-visit guide | Gym etiquette, how to use machines, basics |
| F34 | Promise and comeback card | Monday target, Sunday promise vs actual; card returns after a missed week. The optional week plan (FB-006, pick the days) is already built and is the "Monday target" half |
| F35 | Calories from food photos | Same model; results can be corrected |

## Later
| ID | Feature |
|---|---|
| F36 | 2-minute sitting break at the desk |
| F37 | Friend check-in link without an account |
| F38 | Variation rotation every 4-6 weeks |
| F39 | Level up to free weights |
| F40 | Program generator |

## Far
| ID | Feature |
|---|---|
| F41 | Mature gamification. **Started early in cp11 (achievements and challenges, see `docs/ROADMAP.md`)**; anything beyond that is still decided after 12 weeks of data |
| F42 | Invite friends, own accounts. First slice built (friend-accounts): invite by email, both accept, feed of finished sessions (safe facts), cheers, poke. No comments, no leaderboard (Dito, 18 Dec) |
| F43 | Weight module toggle for other users |

## Very last
| ID | Feature |
|---|---|
| F44 | Import history from Hevy in a few taps |

## Friend circle guardrails (F26-F29, F34, F42)
- For Dito only. The wife's data never enters cards, recaps, tags, or friend views.
- Weight, photos, measurements, and food don't go on cards by default.
- Poke: invitation tone; does not mention how long someone has been missing.
- A session still counts even if it isn't posted.
