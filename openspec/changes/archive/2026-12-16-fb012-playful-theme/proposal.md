# Proposal: Playful look (FB-012)

## Why
A cartoon, game-like look makes the app more fun to open. It must stay a skin: same screens, same components, same rules.

## What Changes
- New daisyUI custom theme **playful**, built on top of the cupcake setup (rule 8: still daisyUI components, no new ones). Original palette (violet, sunny yellow, teal on cream), chunky 2 px outlines, rounded corners, a "pressable" drop shadow on buttons and cards, heavier headings.
- Motion: buttons squish down when pressed; cards pop in once (220 ms). Both turn off with the OS "reduce motion" setting. No shake, no red (error color is warm orange, rule 3).
- Settings → "Look": **Calm** (cupcake, default) or **Playful**. Saved on the phone (localStorage), applied before the first render.
- Not a copy of any existing game's art or look.

Assumptions (Dito didn't answer): opt-in, Calm stays the default; per phone, not synced.

## Capabilities

### Modified Capabilities
- `app-shell`: adds a per-phone look choice.

## Impact
- `src/app/styles.css` (theme + playful-only rules), new `src/app/theme.ts` with tests, `src/app/main.tsx`, new `src/features/profile/ThemePicker.tsx`, `SettingsScreen.tsx`; e2e `e2e/theme.spec.ts`.
