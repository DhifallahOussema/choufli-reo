-- Schedules scan-reo with pg_cron + pg_net. The shared secret lives only in Vault: cron reads it to call
-- the function, and the function checks it through reo_scan_secret_ok() (service role only).
create extension if not exists pg_net;
create extension if not exists pg_cron;

select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'reo_scan_secret', 'x-scan-secret for the scan-reo Edge Function')
where not exists (select 1 from vault.secrets where name = 'reo_scan_secret');

create function public.reo_scan_secret_ok(s text) returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from vault.decrypted_secrets where name = 'reo_scan_secret' and decrypted_secret = s)
$$;
revoke execute on function public.reo_scan_secret_ok(text) from public, anon, authenticated;
grant execute on function public.reo_scan_secret_ok(text) to service_role;

create function public.run_reo_scan() returns bigint
language sql security definer set search_path = '' as $$
  select net.http_post(
    url := 'https://uiijjdxizizoqmxbakia.supabase.co/functions/v1/scan-reo',
    headers := jsonb_build_object('Content-Type', 'application/json',
      'x-scan-secret', (select decrypted_secret from vault.decrypted_secrets where name = 'reo_scan_secret')),
    body := '{}'::jsonb,
    timeout_milliseconds := 150000)
$$;
revoke execute on function public.run_reo_scan() from public, anon, authenticated;

-- Every 2 hours in the Réo seasons (Feb–Apr, Jul–Sep), every 6 hours otherwise (UTC).
select cron.schedule('reo-scan-season', '7 */2 * 2-4,7-9 *', 'select public.run_reo_scan()');
select cron.schedule('reo-scan-offseason', '7 */6 * 1,5,6,10-12 *', 'select public.run_reo_scan()');
