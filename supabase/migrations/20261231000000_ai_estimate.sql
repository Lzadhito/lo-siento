-- cp08: AI estimate range on food logs, and a per-person daily call counter.
alter table public.food_logs add column if not exists kcal_min numeric, add column if not exists kcal_max numeric;

create table public.ai_calls (
  user_id uuid not null references auth.users(id),
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);
alter table public.ai_calls enable row level security;
create policy ai_calls_select on public.ai_calls for select using (user_id = auth.uid());
grant select on public.ai_calls to authenticated;

-- Counts one call for the signed-in person today (Asia/Jakarta). False once the limit is reached.
create or replace function public.use_ai_call(daily_limit int) returns boolean
language plpgsql security definer set search_path = public as $$
declare today date := (now() at time zone 'Asia/Jakarta')::date; used int;
begin
  if auth.uid() is null then return false; end if;
  insert into public.ai_calls (user_id, day, count) values (auth.uid(), today, 0) on conflict do nothing;
  update public.ai_calls set count = count + 1 where user_id = auth.uid() and day = today and count < daily_limit returning count into used;
  return used is not null;
end $$;
revoke execute on function public.use_ai_call(int) from anon;
grant execute on function public.use_ai_call(int) to authenticated;
