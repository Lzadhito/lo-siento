# Roadmap 14 Dec 2026 - 3 Jan 2027

> **Mobile only, for now.** Lo Siento is a mobile-first PWA, and for launch it is mobile only: design and test at 360-430 px width, one-handed. No desktop or tablet layouts yet.

| M | Dates | Features | Done when |
|---|---|---|---|
| M0 | 14-15 Dec | Scaffold, PWA, login, Dexie, sync, RLS, Netlify site linked to `main` | Installed on 2 phones via the deployed Netlify URL; privacy tests pass |
| M1 | 16-19 Dec | F01, F02, F04, F05, F06, F09 | One full session can be done offline at the gym |
| M2 | 20-22 Dec | F12, F13, F14, F18 | Log food in < 15 seconds; 20-food test runs |
| M3 | 23-25 Dec | F07, F08, F10, F03 | All Swap reasons work |
| M4 | 26-28 Dec | F15, F16, F17, F19 | ~30 foods available |
| M5 | 29-31 Dec | F11, F20-F25 | Consistency map and privacy toggle work |
| M6 | 1-3 Jan | Dry run at the gym, fixes | Wife completes 1 session without help |

Start using M1 at the gym as soon as it's ready. Early feedback is worth more.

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
