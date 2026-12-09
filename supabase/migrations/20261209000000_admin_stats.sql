-- Aggregate-only stats for /admin. No emails, names or ids ever leave this function: only counts.
-- SECURITY DEFINER so it can count auth.users; it refuses anyone who is not in public.admins.
create function public.admin_stats() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare r jsonb;
begin
  if not public.is_admin() then raise exception 'not allowed' using errcode = '42501'; end if;
  select jsonb_build_object(
    'generated_at', now(),
    'users_total', (select count(*) from auth.users),
    'users_7d', (select count(*) from auth.users where created_at > now() - interval '7 days'),
    'users_30d', (select count(*) from auth.users where created_at > now() - interval '30 days'),
    'active_7d', (select count(*) from auth.users where last_sign_in_at > now() - interval '7 days'),
    'active_30d', (select count(*) from auth.users where last_sign_in_at > now() - interval '30 days'),
    'with_study_data', (select count(distinct user_id) from public.user_data),
    'signups_by_day', coalesce((
      select jsonb_agg(jsonb_build_object('day', d::date, 'n', coalesce(c.n, 0)) order by d)
      from generate_series((now() at time zone 'Africa/Tunis')::date - 29, (now() at time zone 'Africa/Tunis')::date, interval '1 day') d
      left join (select (created_at at time zone 'Africa/Tunis')::date as day, count(*) n from auth.users group by 1) c on c.day = d::date), '[]'::jsonb),
    'posts', (select coalesce(jsonb_object_agg(k, n), '{}'::jsonb) from (select kind || ':' || status as k, count(*) n from public.community_posts group by 1) t),
    'announcements', (select coalesce(jsonb_object_agg(status, n), '{}'::jsonb) from (select status, count(*) n from public.announcements group by 1) t)
  ) into r;
  return r;
end $$;

revoke all on function public.admin_stats() from public, anon;
grant execute on function public.admin_stats() to authenticated;
