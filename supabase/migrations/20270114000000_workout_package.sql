-- FB-063 (openspec workout-packages): the ready-made plan a person follows, as an id from src/content/packages.ts.
-- Null means the usual A and B. The check keeps it an id. Same table, same RLS: only the owner reads it.
alter table public.profiles add column if not exists workout_package text check (workout_package ~ '^[a-z][a-z0-9_]{0,31}$');
