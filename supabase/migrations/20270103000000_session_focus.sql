-- FB-024 (openspec session-focus): the ready-made focus session a workout was built from.
-- Null for the recommended A or B. Same table, same RLS: nothing new is shared.
alter table public.workout_sessions add column if not exists focus text;
