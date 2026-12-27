-- FB-052 (openspec after-workout-questions): the two optional answers after a workout.
-- Same table, same RLS. The friends feed lists its columns, so these are not part of it.
alter table public.workout_sessions add column if not exists too_easy text[];
alter table public.workout_sessions add column if not exists next_focus text;
