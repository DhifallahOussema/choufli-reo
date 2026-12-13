-- Admins can also be listed by Google email, so access works before the person's first sign-in.
-- Add one (Supabase SQL editor): insert into public.admin_emails (email) values ('someone@gmail.com');
create table public.admin_emails (
  email text primary key check (email = lower(email)),
  created_at timestamptz not null default now()
);
alter table public.admin_emails enable row level security;  -- no policies: managed in the dashboard only

create or replace function public.is_admin() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admins where user_id = auth.uid())
      or exists (select 1 from public.admin_emails where email = lower(auth.jwt() ->> 'email'))
$$;
-- The initial admin email was inserted directly in the project, not committed here.
