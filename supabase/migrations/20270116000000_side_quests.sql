-- FB-077 (openspec sports-or-gym): what a person comes here for, as ids from src/content/side-quests.ts.
-- Null means a profile from before this: the gym. The check keeps them ids, at least one. Same table, same RLS: only the owner reads it.
alter table public.profiles add column if not exists side_quests text[]
  check (cardinality(side_quests) between 1 and 32 and array_to_string(side_quests, ',', '') ~ '^[a-z][a-z0-9_]{0,31}(,[a-z][a-z0-9_]{0,31})*$');
