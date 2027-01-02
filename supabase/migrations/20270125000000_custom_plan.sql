-- FB-104 (openspec custom-plan): a person's own workout days, exercise ids only. Same table and RLS as
-- workout_package: nothing new is shared with friends.
alter table public.profiles add column if not exists custom_plan jsonb
  check (jsonb_typeof(custom_plan -> 'days') = 'array' and pg_column_size(custom_plan) <= 4000);
