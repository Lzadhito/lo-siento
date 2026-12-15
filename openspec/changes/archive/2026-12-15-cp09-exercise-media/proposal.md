# Proposal: CP09 Exercise media

**Third party: free-exercise-db (public domain).** ExerciseDB was the first plan, but its GIFs are personal use only and this repo is public, so they can't be committed or precached from it.

## Why
F02 and F03 need real pictures. Until now the exercise screen and the gallery show "Photo coming soon", so a beginner has to guess what a machine or movement looks like.

## What Changes
- Map every program exercise and replacement to a start and end photo from free-exercise-db, or to `null` when no photo shows the same movement (no wrong pictures).
- Store the photos in `public/media/exercises/` as 640 px WebP (about 1 MB for 26 photo pairs) and precache them, so they work at the gym with no signal.
- Exercise screen: the start and end photos cross-fade in a loop, like a GIF. Reduced motion shows the start photo only.
- Gallery: real start and end photos, swipeable, with a credit line.
- Swap options get a small photo so the person can spot the machine.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `exercise-gallery`: real photos replace placeholders; new moving photo and photo source rules.

## Impact
- PWA precache grows from about 0.5 MB to 1.55 MB. iOS gives a home-screen PWA far more than that, so this is safe on both phones.
- 7 items still have no photo (suitcase carry, curl-up, bird dog, arm bike, band pulldown, glute drive machine, chest-supported row). Dito can supply own photos later (F03 "own video").
