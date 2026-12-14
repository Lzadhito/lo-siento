# Roadmap 14 Dec 2026 - 4 Jan 2027

> **Mobile only, for now.** Lo Siento is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

**Launch: Sunday 20 Dec 2026.** Launch means one full training session works offline at the gym. Everything else follows after launch, in the same order. Work is tracked as OpenSpec changes in `openspec/changes/`.

## Launch
| Change | Dates | Done when |
|---|---|---|
| cp01 local foundation | 14 Dec | Done (archived) |
| cp01b foundation refinements | 14-15 Dec | Tiers, choices, warm-up options, name-free first run, update prompt |
| cp02 training session | 16-19 Dec | One full session can be done offline at the gym |
| Dry run at the gym | 19-20 Dec | A full session done on both phones; fixes |

## After launch
| Change | Dates | Done when |
|---|---|---|
| cp03 food core | 21-22 Dec | Log food in < 15 seconds |
| cp04 gym adaptation | 23-24 Dec | All Swap reasons work |
| cp05 food catalog | 25-26 Dec | ~30 foods available |
| cp06 consistency | 27-28 Dec | Consistency map works |
| cp07 backend, sync and privacy | 29-31 Dec | Privacy toggle and RLS tests pass; installed on 2 phones via Netlify |
| cp08 AI food estimate | 1 Jan | 20-food test runs |
| cp09 exercise media | 2 Jan | Media shows for every exercise |
| cp10 launch readiness | 3-4 Jan | Full feature set; one person completes 1 session without help. Checklist: `docs/LAUNCH.md` |

The milestone prompts below (M0-M6) are from the first plan; M1 is cp02, M2 cp03 + cp08, M3 cp04, M4 cp05, M5 cp06 + cp07, M6 cp10.

Start using cp02 at the gym as soon as it's ready. Early feedback is worth more.

## Prompts for Claude Code

**M0**
> Read CLAUDE.md and all the docs. Make a plan for M0 only. Point out anything unclear. Don't code until I approve.

**M1**
> Do M1 according to PRD, RULES, and CONTENT. Write the domain functions with tests first, then the UI. Make a plan first.

**M2**
> Do M2. Check the official Meta Model API documentation before writing the Edge Function. Create the 20-food test script. Make a plan first.

**M3**
> Do M3. Propose a list of replacements per exercise in a table for me to review before it goes into code.

**M4**
> Do M4. For each food, list the source of its numbers; items without a source are marked verified: false.

**M5**
> Do M5. Add tests: hidden data cannot be read and is removed from the partner cache.

**M6**
> Run typecheck, test, build, and Playwright tests at 390 px in offline mode. List everything that fails, then fix them one by one.

## What you need to prepare
- [ ] Supabase account
- [ ] Netlify account
- [ ] Meta Model API key
- [ ] Birth year for you and your wife (entered in the app)
- [ ] Answer: do you have knee or back pain right now?
- [ ] Where you buy food most often
- [ ] Conversation with your wife about privacy limits (see ARCHITECTURE)
