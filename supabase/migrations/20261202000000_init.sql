-- Choufli Réo: initial schema.
-- Three groups: editable content (public read, edited in the Supabase dashboard),
-- moderated community posts, and each user's synced study data.

-- ============ Editable content ============
create table public.site_texts (
  key text primary key,
  value text not null,
  updated_at timestamptz not null default now()
);

create table public.guide_chapters (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  title text not null,
  body text not null,               -- lines: "- " bullet, "1. " numbered, "Étape n –" heading, "⚠️" warning
  cta_universities boolean not null default false,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.faq_items (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  question text not null,
  answer text not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.universities (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,
  name text not null,
  icon text not null default '🏛️',
  site_url text not null,
  notice_url text not null,
  notice_label text not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.procedure_steps (
  id bigint generated always as identity primary key,
  step_no int not null unique,
  title text not null,
  date_label text not null default 'Date non confirmée',
  description text not null,
  status text not null default 'pending' check (status in ('pending', 'confirmed')),
  status_label text not null default 'En attente de publication officielle',
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

create table public.reobot_kb (
  id bigint generated always as identity primary key,
  sort_order int not null default 0,  -- first matching pattern wins
  pattern text not null,              -- JavaScript regular expression source
  flags text not null default 'i',
  answer text not null,
  published boolean not null default true,
  updated_at timestamptz not null default now()
);

alter table public.site_texts enable row level security;
alter table public.guide_chapters enable row level security;
alter table public.faq_items enable row level security;
alter table public.universities enable row level security;
alter table public.procedure_steps enable row level security;
alter table public.reobot_kb enable row level security;

-- Anyone can read published content. No write policies: edits happen in the dashboard (service role).
create policy "read texts" on public.site_texts for select to anon, authenticated using (true);
create policy "read chapters" on public.guide_chapters for select to anon, authenticated using (published);
create policy "read faq" on public.faq_items for select to anon, authenticated using (published);
create policy "read universities" on public.universities for select to anon, authenticated using (published);
create policy "read steps" on public.procedure_steps for select to anon, authenticated using (published);
create policy "read kb" on public.reobot_kb for select to anon, authenticated using (published);

-- ============ Community (moderated) ============
create table public.community_posts (
  id uuid primary key default gen_random_uuid(),
  kind text not null check (kind in ('question', 'experience', 'review')),
  author_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  display_name text check (char_length(display_name) <= 30),
  body text not null check (char_length(body) between 1 and 300),
  rating smallint check (rating between 1 and 5),
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  answer text,                      -- reply from the team, shown under a question
  created_at timestamptz not null default now(),
  moderated_at timestamptz,
  constraint rating_only_for_reviews check ((kind = 'review') = (rating is not null))
);
create index community_posts_public on public.community_posts (status, kind, created_at desc);
create index community_posts_author on public.community_posts (author_id, created_at desc);

alter table public.community_posts enable row level security;

-- Approved questions and experiences are public; site reviews are only read by the team. Authors see their own posts.
create policy "read approved or own posts" on public.community_posts for select to anon, authenticated
  using ((status = 'approved' and kind <> 'review') or author_id = auth.uid());

-- Signed-in users can only create pending posts in their own name.
create policy "create own pending post" on public.community_posts for insert to authenticated
  with check (author_id = auth.uid() and status = 'pending' and answer is null and moderated_at is null);

-- Anti-spam kept from the original app: 8 s between posts, plus a daily cap of 20.
create function public.community_rate_limit() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from community_posts where author_id = new.author_id and created_at > now() - interval '8 seconds') then
    raise exception 'rate limit: wait a few seconds';
  end if;
  if (select count(*) from community_posts where author_id = new.author_id and created_at > now() - interval '1 day') >= 20 then
    raise exception 'rate limit: daily cap reached';
  end if;
  return new;
end $$;
create trigger community_rate_limit before insert on public.community_posts
  for each row execute function public.community_rate_limit();

-- ============ Study data sync (Réviser) ============
-- One row per localStorage key (cal, wins, ses, mdur, seslog, tmcfg, ...), value = the same JSON the app stores.
create table public.user_data (
  user_id uuid not null default auth.uid() references auth.users (id) on delete cascade,
  key text not null check (char_length(key) <= 40),
  value jsonb,
  updated_at timestamptz not null default now(),
  primary key (user_id, key)
);

alter table public.user_data enable row level security;
create policy "own study data" on public.user_data for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
