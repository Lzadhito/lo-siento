# Side Quest docs package

## How to use
1. Create a new repo folder and copy `CLAUDE.md` and the `docs/` folder into it.
2. Run `git init`, then commit.
3. Run `claude` in that folder.
4. Paste the **M0** prompt from `docs/ROADMAP.md`.
5. One milestone, one session, one commit.

If you use Amp: copy `CLAUDE.md` to `AGENTS.md`.

## Before M1
Read the items marked **(assumption)** in `docs/RULES.md` and `docs/CONTENT.md`, then approve or change them.

## Run, test and build
Needs [Bun](https://bun.sh) (version in `packageManager`) and Node 22 or newer. Bun installs and runs the scripts; Vite, Vitest and Playwright still run on Node.

```bash
bun install
```

| Command | What it does |
|---|---|
| `bun run dev` | Dev server with hot reload |
| `bun run typecheck` | TypeScript strict check |
| `bun run test` | Unit and component tests (Vitest) |
| `bun run build` | Production build into `dist/` |
| `bun run preview` | Serve `dist/` locally on port 4173 |
| `bun run e2e` | Playwright tests at 390 px, including offline. Builds first and starts its own preview server |

The first time, Playwright needs a browser: `npx playwright install chromium`.
If a Chromium is already installed (for example in a cloud session), point to it instead:
`PW_CHROMIUM_PATH=/path/to/chromium bun run e2e`.
