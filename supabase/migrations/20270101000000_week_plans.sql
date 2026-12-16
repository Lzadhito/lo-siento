-- FB-006: optional weekly plan (which days the person means to train).
-- Owner only, even when sharing with the partner: a plan is private (CLAUDE.md rule 1).
create table public.week_plans (
  id uuid primary key, user_id uuid not null references auth.users(id),
  week date not null, days smallint[] not null default '{}',
  created_at timestamptz not null, updated_at timestamptz not null, deleted_at timestamptz,
  check (days <@ array[0,1,2,3,4,5,6]::smallint[])
);
alter table public.week_plans enable row level security;
create policy week_plans_select on public.week_plans for select using (user_id = auth.uid());
create policy week_plans_insert on public.week_plans for insert with check (user_id = auth.uid());
create policy week_plans_update on public.week_plans for update using (user_id = auth.uid()) with check (user_id = auth.uid());
create index on public.week_plans (user_id, updated_at);
create trigger keep_latest before update on public.week_plans for each row execute function public.keep_latest();
grant select, insert, update on public.week_plans to authenticated;
