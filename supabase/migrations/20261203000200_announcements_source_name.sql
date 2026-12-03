-- Public readers cannot see announcement_sources, so each announcement keeps the source's display name.
alter table public.announcements add column source_name text;
update public.announcements a set source_name = regexp_replace(s.name, ' \(page Réo\)$', '') from public.announcement_sources s where s.id = a.source_id;
