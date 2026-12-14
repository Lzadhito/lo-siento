# Checkpoints to 4 Jan 2027

Breaks each milestone in `ROADMAP.md` into checkpoints (CP). A checkpoint is done only when its **gate** passes.
Every CP also needs `typecheck`, `test`, and `build` to pass.
This file is a proposal. `PRD.md`, `PRD_DETAIL.md`, `RULES.md`, and `ROADMAP.md` still decide; if they disagree with this file, they win.

Status: `[ ]` todo · `[~]` in progress · `[x]` done

---

## M0: Foundation (14-15 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 0.1 | Scaffold: Vite, React, TS strict, Framework7, Vitest, Playwright, folder layout from CLAUDE.md, pinned lockfile | `typecheck`/`test`/`build` all pass on an empty app |
| [ ] 0.2 | PWA: manifest, icons, service worker, precached app shell | Installs to home screen on Android + iOS; opens in airplane mode |
| [ ] 0.3 | Supabase: schema from `DATA_MODEL.md`, RLS policies, public sign-up off, 2 accounts in 1 household | **RLS test:** B can't read A while `share_with_partner = false`; B can read once it's on |
| [ ] 0.4 | Dexie + outbox sync: UUIDs on the phone, `updated_at` wins, soft delete, sync on open/online/foreground | Write offline, go online, row reaches Supabase; partner data leaves Dexie when the toggle goes off |
| [ ] 0.5 | Login + profile (sex, birth year, height, sessions/week, pregnant/breastfeeding) | **M0 done:** both phones logged in, profile saved |

## M1: One full session at the gym, offline (16-19 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 1.1 | Content: Sessions A/B, warm-up, McGill Big 3, cardio, technique points, "why" lines (`src/content/`) | Zod schema validates all content |
| [ ] 1.2 | Domain: A/B rotation (Dito A-B-A / B-A-B, wife A/B), week Mon-Sun Asia/Jakarta, sets per week (2 → 3), load rules (calibration, up, down) | Unit tests for every rule in `RULES.md` > Load |
| [ ] 1.3 | F04 per-person profile: load + seat/pad note per exercise | Dito's and wife's loads don't mix |
| [ ] 1.4 | F01 Today's session + F02 exercise screen (GIF, machine image, 2-3 cues, back position) | Opens to correct session; missed session creates no "debt"; media works offline |
| [ ] 1.5 | F05 set guide: log reps + reps in reserve, rest timer, next-set target · F06 auto load | Load suggestion for next session matches the domain functions |
| [ ] 1.6 | F09 safety brake: start screening, pre-session check, soreness after; danger signs → stop and see a doctor | Heavy soreness → next session has 1 fewer set |
| [ ] 1.7 | Finish flow (finish after ≥1 weighted exercise = completed) | **M1 done:** a full session in airplane mode at 390 px, synced afterward |

## M2: Food logging (20-22 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 2.1 | Domain: BMR/TDEE/allowance, lower bounds, protein, no deficit when pregnant/breastfeeding | Unit tests for `RULES.md` > Daily allowance |
| [ ] 2.2 | F12 daily allowance on screen | Matches the domain output for both profiles |
| [ ] 2.3 | F13 log food: "my food" 1 tap, local search, free text saved as `pending` offline | Log a saved food in < 15 seconds |
| [ ] 2.4 | Edge Function `estimate-food`: login check, daily limit, only text + reference list sent, Zod re-validation, key in secrets | Keys never in the client bundle; a bad model reply doesn't crash |
| [ ] 2.5 | AI result: components + estimate + range, correctable, saved to "my food" | 20-food test script; median diff ≤ 25% |
| [ ] 2.6 | F14 rest of today (3-5 options from our list) · F18 weight trend (weekly avg + waist) | **M2 done** |

## M3: Swap, machines, knees (23-25 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 3.1 | Replacements table per exercise, **reviewed by Dito before it goes into code** | Dito approves the table |
| [ ] 3.2 | Domain: replacement picking (same pattern, back-friendly, prefer `found`), 2 misses → offer `absent`, load history by pattern | Unit tests |
| [ ] 3.3 | F08 Swap: 4 reasons; "in use" offers swap-order too | All 4 reasons work offline |
| [ ] 3.4 | F07 machine recognition: found / not found / "I see a different machine"; statuses; own photo | Status is shared across the household |
| [ ] 3.5 | F10 knee mode: 0-10 scale → actions from `RULES.md`; ends after 2 pain-free sessions | Unit tests for each knee row |
| [ ] 3.6 | F03 gallery: GIF + start/end photos, swipeable | **M3 done** |

## M4: Food catalog (26-28 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 4.1 | ~30 foods with `source` (TKPI / label) or `verified: false` | Source list reviewed; no made-up numbers |
| [ ] 4.2 | F16 catalog by place · F15 Warteg mode (packs, tick sides, tips, kcal/protein/price) | Pack totals come from the food list |
| [ ] 4.3 | F17 cheap home menu + plate guide | |
| [ ] 4.4 | F19 low-energy alarm (empty food log → just ask) | Unit tests; **M4 done** |

## M5: Consistency and partner (29-31 Dec)
| CP | Scope | Gate |
|---|---|---|
| [ ] 5.1 | F20 weekly target, ±30-minute session, short-session offer after a missed week | |
| [ ] 5.2 | F21 consistency map: complete weeks, week streak, total sessions | No daily streaks, no red for misses |
| [ ] 5.3 | F22 own rewards · F23 load chart + baseline questions | Wife's rewards private unless shared |
| [ ] 5.4 | F24 partner progress + reactions; own toggle, default hidden · F11 "I'm unsure" + Dito's text reply | **Tests:** hidden data can't be read and leaves the partner cache |
| [ ] 5.5 | F25 session complete screen (Dito: screenshot-friendly; wife: no share; no weight/food) | **M5 done** |

## M6: Dry run (1-3 Jan)
| CP | Scope | Gate |
|---|---|---|
| [ ] 6.1 | Playwright at 390 px, offline; fix list | All pass |
| [ ] 6.2 | Real gym dry run | **Wife completes 1 session without help** |

---

## If time runs short
Cut in the order from `PRD.md`: Dito's video message → full progress beyond the scale → photo calories → full exercise gallery → full food catalog → full machine gallery.
