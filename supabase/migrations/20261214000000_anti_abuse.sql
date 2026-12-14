-- Anti-abuse hardening (additive, reversible). Does not touch community_posts policies (admin screen owns those).

-- 1. Least privilege: visitors (anon) only ever read; RLS already blocks writes, this removes the grants too.
do $$ declare t text; begin
  for t in select tablename from pg_tables where schemaname = 'public' loop
    execute format('revoke insert, update, delete, truncate, references, trigger on public.%I from anon', t);
    execute format('revoke truncate, references, trigger on public.%I from authenticated', t);
  end loop;
end $$;
-- Trigger function: nobody needs to call it over the API.
revoke execute on function public.community_rate_limit() from public, anon, authenticated;

-- 2. Switches Ouss flips in the Table Editor (no API access: RLS on, no policies).
create table public.security_settings (
  id boolean primary key default true check (id),
  turnstile_required boolean not null default false,  -- turn on once the Turnstile keys are set (see README)
  posts_per_user_day int not null default 20,
  pending_per_user int not null default 5,
  posts_global_hour int not null default 200
);
insert into public.security_settings default values;
alter table public.security_settings enable row level security;
revoke all on public.security_settings from anon, authenticated;

-- 3. One-time Turnstile passes, written by the verify-turnstile Edge Function (service role), used up by the next post.
create table public.captcha_passes (
  user_id uuid primary key references auth.users (id) on delete cascade,
  expires_at timestamptz not null
);
alter table public.captcha_passes enable row level security;
revoke all on public.captcha_passes from anon, authenticated;

create index if not exists community_posts_created on public.community_posts (created_at desc);

-- 4. Post limits: 8 s between posts (original), per-user daily cap, max pending per user, site-wide hourly flood cap, Turnstile pass.
create or replace function public.community_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
declare s security_settings;
begin
  select * into s from security_settings limit 1;
  if exists (select 1 from community_posts where author_id = new.author_id and created_at > now() - interval '8 seconds') then
    raise exception 'rate limit: wait a few seconds';
  end if;
  if (select count(*) from community_posts where author_id = new.author_id and created_at > now() - interval '1 day') >= coalesce(s.posts_per_user_day, 20) then
    raise exception 'rate limit: daily cap reached';
  end if;
  if (select count(*) from community_posts where author_id = new.author_id and status = 'pending' and kind <> 'review') >= coalesce(s.pending_per_user, 5) then
    raise exception 'rate limit: too many posts waiting for review';
  end if;
  if (select count(*) from community_posts where created_at > now() - interval '1 hour') >= coalesce(s.posts_global_hour, 200) then
    raise exception 'rate limit: site busy';
  end if;
  if coalesce(s.turnstile_required, false) then
    delete from captcha_passes where user_id = new.author_id and expires_at > now();
    if not found then raise exception 'captcha required'; end if;
  end if;
  return new;
end $$;
revoke execute on function public.community_rate_limit() from public, anon, authenticated;

-- 5. Study-data sync: cap size per value and keys per user (today: max 10 keys, max ~2 KB per value).
alter table public.user_data add constraint user_data_value_size check (pg_column_size(value) <= 65536);
create or replace function public.user_data_cap() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  -- upserts of an existing key also pass through BEFORE INSERT, so only new keys count
  if not exists (select 1 from user_data where user_id = new.user_id and key = new.key)
     and (select count(*) from user_data where user_id = new.user_id) >= 50 then
    raise exception 'user_data: too many keys';
  end if;
  return new;
end $$;
revoke execute on function public.user_data_cap() from public, anon, authenticated;
create trigger user_data_cap before insert on public.user_data for each row execute function public.user_data_cap();
