# Architecture

```
Phone (PWA)
  UI (Framework7 React)
   -> Dexie (UI data source)
   -> outbox --sync--> Supabase (Auth, Postgres + RLS, Storage)
                          -> Edge Function estimate-food -> Meta Model API
```

## Why these choices
| Part | Choice | Reason |
|---|---|---|
| UI | Framework7 React | Mobile components already built |
| Local | Dexie (IndexedDB) | The gym works without signal |
| Backend | Supabase | Auth, Postgres, RLS for privacy, functions to keep keys safe |
| PWA | vite-plugin-pwa | Install to home screen, cache media |

Note: this stack is a proposal. If you want to change it, change it at the start (M0).

## Sync
- Row IDs are created on the phone (UUID).
- Every write: save to Dexie, add to `outbox`.
- Send when online, when the app opens, and when it returns to the foreground. Don't rely on Background Sync (not supported on iOS).
- Conflicts: the latest `updated_at` wins. Each person only writes their own data, so conflicts are rare.
- Deletes use `deleted_at` (soft delete).
- Partner data is fetched separately and **removed from Dexie** as soon as its visibility is turned off.

## Local data (`src/data/`)
- One Dexie database per account: `lo-siento:<account id>`. Two accounts on one phone never share rows. Logout deletes that database, outbox included (`deleteAccountDb`).
- Every row has `id` (UUID made on the phone), `created_at`, `updated_at`, `deleted_at`.
- Features write only through `createRepo(db, table)`: `save` and `remove` (soft delete) write the row and an `outbox` entry in one transaction. If the outbox write fails, the row is not saved.
- Outbox entry: `{ id, table, row_id, op: upsert | delete, at }`. Nothing sends it yet; the sender comes with sync.
- `navigator.storage.persist()` is requested on first run, best effort. Safari can still evict data for unused installed apps; the server copy is the real backup once sync exists.

## Privacy
- Launch: two separate accounts in one `household`, public sign-up turned off. Designed so more users and an optional partner link can come later.
- Default: data can only be read by its owner.
- The partner may read only if the owner turns on `share_with_partner`.
- A RLS test is required: account B cannot read A's data while the toggle is off.
- Photo storage: private bucket, signed URLs.
- **Limit to understand:** RLS does not restrict the owner of the Supabase project. Anyone with access to the dashboard or the service key can read all data. The wife needs to know this. If she wants full privacy from Dito, on-device encryption is needed (not in the plan yet).

## AI calorie estimate
- Model: `muse-ember-1.1` (Meta Model API, `https://api.meta.ai/v1`). Store the model name in env.
- Called **only** from the Edge Function; `MODEL_API_KEY` is stored as a secret.
- The function must check login and limit the number of calls per day.
- Send: food text + the local reference list. No names, weight, or user id.
- Set reasoning effort as low as possible while still accurate, for cost and speed.
- Ask for JSON output with a schema, then **re-validate with Zod**:
```ts
{ items: { name: string; portion: string; kcal: number; protein_g: number }[],
  kcal_total: number, kcal_min: number, kcal_max: number, protein_g_total: number }
```
- On failure or offline: the entry is still saved with status `pending`.
- Before production: check the official documentation for request format, pricing, and data usage terms.

## Media and offline
- Precache: app shell, content, exercise media in the programs + their replacements.
- Media for shipped builds: free-exercise-db (public domain, 2 photos per exercise) or our own photos. ExerciseDB V1 is personal use only (not in a public repo, not for other users), so the app must not depend on it.
- Change 01 precaches only the app shell and content; no exercise media yet.
