-- FB-051 (openspec avatar-picker): the ready-made avatar a person picked, as an id from src/content/avatars.ts.
-- Null means the first letter of their name. The check keeps it an id: no links and no free text.
alter table public.profiles add column if not exists avatar text check (avatar ~ '^[a-z][a-z0-9-]{0,31}$');

-- Friends see it wherever they already see the name. A new result column needs a drop and create, so the grants are set again.
drop function public.my_friends();
create function public.my_friends()
returns table (friendship_id uuid, user_id uuid, display_name text, status text, since timestamptz, avatar text)
language sql stable security definer set search_path = public as $$
  select f.id, o.other, coalesce(p.display_name, 'Friend'), f.status, f.updated_at, p.avatar
  from public.friendships f
  cross join lateral (select case when f.user_a = auth.uid() then f.user_b else f.user_a end as other) o
  left join public.profiles p on p.user_id = o.other and p.deleted_at is null
  where auth.uid() in (f.user_a, f.user_b) and f.deleted_at is null
    and (f.status = 'active' or f.requested_by <> auth.uid())
$$;
revoke execute on function public.my_friends() from public, anon;
grant execute on function public.my_friends() to authenticated;
