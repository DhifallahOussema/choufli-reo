-- These sites time out from Supabase's servers (they likely block foreign IPs). Paused until a relay in Tunisia exists.
-- Re-enable one from /admin (Activer) or with: update public.announcement_sources set active = true where id = ...;
update public.announcement_sources set active = false, updated_at = now()
where url in (
  'https://utm.rnu.tn/utm/fr/actualite',
  'https://uso.rnu.tn/fr_actualit',
  'https://um.rnu.tn/fr/actualit%C3%A9s/',
  'https://um.rnu.tn/fr/vie-%C3%A0-luniversit%C3%A9/concours-de-r%C3%A9orientation/',
  'https://uss.rnu.tn/news/students',
  'https://uss.rnu.tn/page/concour_reorientation',
  'http://www.univgb.rnu.tn/Fr/actualites-de-l-universite_7_57',
  'https://ugaf.rnu.tn/fra/articles/categorie/p/1/2/actualites',
  'https://ugaf.rnu.tn/fra/pages/833/Concours-de-r%C3%A9orientation',
  'https://concours-isets.rnu.tn/annonce.php',
  'https://concours-isets.rnu.tn/'
);
