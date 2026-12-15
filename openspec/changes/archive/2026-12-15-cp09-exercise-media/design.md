# Design: CP09 Exercise media

## Source
- free-exercise-db (github.com/yuhonas/free-exercise-db), Unlicense. Each exercise has two JPGs: start (0) and end (1).
- ExerciseDB V1 GIFs are licensed for personal use only. The repo is public and Netlify serves files publicly, so they are not used.

## Mapping
- `src/content/media.ts`: `exerciseMedia` maps each exercise and replacement id to a photo folder or `null`. `photosFor(id)` gives `{ start, end }` URLs.
- A content test fails if an exercise has no entry, an entry has no exercise, a folder is missing a photo, or a photo on disk is unused.
- Close matches (worth Dito's look): glute bridge uses a bodyweight bridge, machine row uses a lever iso row, bodyweight squat to bench uses a plain bodyweight squat, side plank uses a side bridge from the knees, walking cardio all use the treadmill walk.
- The replacement `media` field is removed; the mapping is the one place for media.

## Files
- Resized to fit 640 px, WebP quality 70: 52 files, about 1 MB. Precached via the `webp` glob in `vite.config.ts`.

## UI
- `ExerciseLoop`: two stacked images; the end image fades in and out with a CSS animation (2.4 s). `prefers-reduced-motion` stops it. No GIF file needed.
- `Gallery`: daisyUI carousel with start and end photos and badges; placeholder slots when there is no photo.
- `Thumb`: small start photo on each swap option.
