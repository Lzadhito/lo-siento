# Design: CP10 Launch readiness

This change is mostly a human checkpoint. The code side is small:
- `docs/LAUNCH.md`: one checklist with every assumption (by constant name and file), the nutrition source work, content review, deploy, install and the gym dry run.
- `pnpm check:all`: typecheck, unit tests, build, Playwright offline at 390 px, then the RLS tests, stopping at the first failure. In the cloud container Playwright needs `PW_CHROMIUM_PATH=/opt/pw-browsers/chromium`.

When Dito changes an assumed value, the change goes in `src/domain/constants.ts` (or the file LAUNCH.md names), the matching doc line loses its **(assumption)** mark, and the unit tests that pin the value are updated in the same commit.
