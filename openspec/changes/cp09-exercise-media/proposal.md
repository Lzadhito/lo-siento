# Proposal: CP09 Exercise media (2 Jan, after launch)

**Third party: ExerciseDB V1 (personal use only), free-exercise-db as fallback.**

## Why
F02 and F03 need real GIFs and photos. Until now they use placeholders so nothing earlier waits on media.

## What Changes
- Fetch GIFs/photos for every exercise in the programs and their replacements.
- Precache all of them for offline use.
- Keep licensing: media not committed to a public repo.

## Capabilities

### New Capabilities
None.

### Modified Capabilities
- `training/exercise-gallery`: real media replaces placeholders.

## Impact
- PWA precache size; check iOS storage limits on both phones.
