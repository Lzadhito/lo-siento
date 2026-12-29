-- Istiqamah (the habit app) ticks its workout habit by itself. It is a separate Supabase project, so the
-- `workout-days` function checks who is asking there and matches the Google email to the account here.

-- The Jakarta days on which this account had a workout that counts. The person asks about themselves, so the
-- friend sharing switches don't matter. The counting rule is the one in shared_workout_days (RULES.md "Walks").
create function public.workout_days_by_email(p_email text, p_since date) returns date[]
language sql stable security definer set search_path = public as $$
  -- One array, because the API returns at most 1000 rows and a first import asks for everything.
  with me as (select id from auth.users where lower(email) = lower(p_email)),
  days(day) as (
    select (w.finished_at at time zone 'Asia/Jakarta')::date
    from public.workout_sessions w, me
    where w.user_id = me.id and w.deleted_at is null and (w.finished_at at time zone 'Asia/Jakarta')::date >= p_since
      and exists (select 1 from public.set_logs s where s.session_id = w.id and s.deleted_at is null)
    union
    select c.done_on from public.class_logs c, me
    where c.user_id = me.id and c.deleted_at is null and c.done_on >= p_since
    group by c.done_on
    having bool_or(c.class_type not in ('walk', 'bike', 'elliptical')) or sum(c.duration_min) >= 15
  )
  select coalesce(array_agg(day order by day), '{}') from days
$$;

-- Takes any email, so only the server may call it.
revoke execute on function public.workout_days_by_email(text, date) from public, anon, authenticated;
grant execute on function public.workout_days_by_email(text, date) to service_role;
