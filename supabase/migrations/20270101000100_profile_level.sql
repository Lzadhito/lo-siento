-- FB-003: workout level on the profile. Older profiles leave it null; the app reads their level from `tier`.
alter table public.profiles add column level text check (level in ('starting', 'steady', 'strong'));
