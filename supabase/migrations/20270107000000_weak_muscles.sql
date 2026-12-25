-- FB-015 (openspec session-guide-cooldown): muscles the person marked as still feeling weak at the finish.
-- Same table, same RLS. The friends feed lists its columns, so this one is not part of it.
alter table public.workout_sessions add column if not exists weak_muscles text[];
