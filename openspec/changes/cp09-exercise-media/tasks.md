# Tasks

## 1. Content
- [x] 1.1 Map every exercise and replacement to a free-exercise-db folder or null; drop the replacement `media` field. Verify: content tests (entry for every id, files exist, none unused).
- [x] 1.2 Resize photos to 640 px WebP in `public/media/exercises/`. Verify: about 1 MB total.

## 2. App
- [x] 2.1 Moving photo on the exercise screen, real photos in the gallery, thumbnails on swap options. Verify: component tests.
- [x] 2.2 Precache WebP. Verify: offline Playwright test fetches every photo from the cache.

## 3. Wrap-up
- [x] 3.1 Update CONTENT.md with source, license and gaps.
- [x] 3.2 Run `typecheck`, `test`, `build`, Playwright. Verify: all pass; report failures exactly as they are.
