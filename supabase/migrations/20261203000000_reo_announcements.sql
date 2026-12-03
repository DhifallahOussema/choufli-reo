-- Réo announcement listener: the scan-reo Edge Function reads each source page, keeps links about
-- réorientation and stores them as pending announcements. An admin approves them in /admin; the site shows approved ones.

-- ============ Admins ============
-- Add an admin: insert into public.admins (user_id) select id from auth.users where email = '...';
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;
create policy "see own admin row" on public.admins for select to authenticated using (user_id = auth.uid());

create function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
$$;
grant execute on function public.is_admin() to anon, authenticated;

-- ============ Sources ============
create table public.announcement_sources (
  id bigint generated always as identity primary key,
  name text not null,
  university_id bigint references public.universities (id) on delete set null,
  url text not null unique,
  parser text not null check (parser in ('links', 'wp_json', 'rss', 'dget')),
  link_pattern text,                        -- regex on the absolute link URL; only matching links are considered
  require_keyword boolean not null default true,  -- false for pages dedicated to réorientation: every new link counts
  active boolean not null default true,
  last_checked_at timestamptz,
  last_ok_at timestamptz,                   -- null until the first successful scan (that scan only records a baseline)
  last_status int,
  last_error text,
  fail_count int not null default 0,
  last_found int not null default 0,
  updated_at timestamptz not null default now()
);
alter table public.announcement_sources enable row level security;
create policy "admins read sources" on public.announcement_sources for select to authenticated using (public.is_admin());
create policy "admins toggle sources" on public.announcement_sources for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- Every link already seen per source, so only new ones become announcements.
create table public.announcement_seen (
  source_id bigint not null references public.announcement_sources (id) on delete cascade,
  url text not null,
  first_seen_at timestamptz not null default now(),
  primary key (source_id, url)
);
alter table public.announcement_seen enable row level security;  -- service role only

-- ============ Announcements ============
create table public.announcements (
  id uuid primary key default gen_random_uuid(),
  source_id bigint references public.announcement_sources (id) on delete set null,
  title text not null,
  url text not null unique,
  published_at timestamptz,
  detected_at timestamptz not null default now(),
  matched_keyword text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'rejected')),
  reviewed_at timestamptz,
  reviewed_by uuid references auth.users (id) on delete set null
);
create index announcements_status on public.announcements (status, detected_at desc);
alter table public.announcements enable row level security;
create policy "read approved announcements" on public.announcements for select to anon, authenticated
  using (status = 'approved' or public.is_admin());
create policy "admins review announcements" on public.announcements for update to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- ============ Sources found on 3 Dec 2026 ============
insert into public.announcement_sources (name, university_id, url, parser, link_pattern, require_keyword) values
  ('Université de Tunis', (select id from public.universities where name = 'Université de Tunis'),
    'https://utunis.rnu.tn/fr/categories/1/actualites', 'links', '/article/\d+/', true),
  ('Université de Tunis El Manar', (select id from public.universities where name = 'Université de Tunis El Manar'),
    'https://utm.rnu.tn/utm/fr/actualite', 'links', '/actualite-\d+-', true),
  ('Université de Carthage', (select id from public.universities where name = 'Université de Carthage'),
    'https://ucar.rnu.tn/wp-json/wp/v2/posts?per_page=30&_fields=date,link,title', 'wp_json', null, true),
  ('Université de la Manouba', (select id from public.universities where name = 'Université de la Manouba'),
    'https://uma.rnu.tn/fr/categories/1/nouveautes', 'links', '/article/\d+/', true),
  ('Université Ez-Zitouna', (select id from public.universities where name ilike '%Zitouna%'),
    'https://uz.rnu.tn/ar/%D8%A3%D8%AE%D8%A8%D8%A7%D8%B1', 'links', '/article/\d+/', true),
  ('Université Ez-Zitouna (page Réo)', (select id from public.universities where name ilike '%Zitouna%'),
    'https://uz.rnu.tn/ar/%D9%85%D9%86%D8%A7%D8%B8%D8%B1%D8%A9-%D8%A5%D8%B9%D8%A7%D8%AF%D8%A9-%D8%AA%D9%88%D8%AC%D9%8A%D9%87', 'links', '/article/\d+/|\.pdf', false),
  ('Université de Jendouba', (select id from public.universities where name = 'Université de Jendouba'),
    'https://uj.rnu.tn/fr/categories/1/actualites', 'links', '/article/\d+/', true),
  ('Université de Sousse', (select id from public.universities where name = 'Université de Sousse'),
    'https://uso.rnu.tn/fr_actualit', 'links', null, true),
  ('Université de Monastir', (select id from public.universities where name = 'Université de Monastir'),
    'https://um.rnu.tn/fr/actualit%C3%A9s/', 'links', '/actualit%C3%A9s/.+', true),
  ('Université de Monastir (page Réo)', (select id from public.universities where name = 'Université de Monastir'),
    'https://um.rnu.tn/fr/vie-%C3%A0-luniversit%C3%A9/concours-de-r%C3%A9orientation/', 'links', '\.pdf|/actualit%C3%A9s/.+', false),
  ('Université de Kairouan', (select id from public.universities where name = 'Université de Kairouan'),
    'https://univ-k.rnu.tn/fr/categories/1/actualites', 'links', '/article/\d+/', true),
  ('Université de Sfax', (select id from public.universities where name = 'Université de Sfax'),
    'https://uss.rnu.tn/news/students', 'links', '/news_details/\d+', true),
  ('Université de Sfax (page Réo)', (select id from public.universities where name = 'Université de Sfax'),
    'https://uss.rnu.tn/page/concour_reorientation', 'links', '\.pdf|/news_details/\d+', false),
  ('Université de Gabès', (select id from public.universities where name = 'Université de Gabès'),
    'http://www.univgb.rnu.tn/Fr/actualites-de-l-universite_7_57', 'links', '_7_57_D\d+', true),
  ('Université de Gafsa', (select id from public.universities where name = 'Université de Gafsa'),
    'https://ugaf.rnu.tn/fra/articles/categorie/p/1/2/actualites', 'links', '/fra/articles/\d+', true),
  ('Université de Gafsa (page Réo)', (select id from public.universities where name = 'Université de Gafsa'),
    'https://ugaf.rnu.tn/fra/pages/833/Concours-de-r%C3%A9orientation', 'links', '\.pdf|/fra/articles/\d+', false),
  ('Université Virtuelle de Tunis', (select id from public.universities where name ilike '%Virtuelle%'),
    'https://www.uvt.rnu.tn/actualites?format=feed&type=rss', 'rss', null, true),
  ('DGET – ISET (annonces)', (select id from public.universities where name ilike '%ISET%' or name ilike '%Etudes Technologiques%' limit 1),
    'https://concours-isets.rnu.tn/annonce.php', 'dget', null, true),
  ('DGET – ISET (page Réo)', (select id from public.universities where name ilike '%ISET%' or name ilike '%Etudes Technologiques%' limit 1),
    'https://concours-isets.rnu.tn/', 'links', '/dget_reo/|/upload/.+\.pdf', false);
