# Choufli Réo

Unofficial student guide to the Tunisian university reorientation contest (Réo), rebuilt with React + Vite and Supabase.
It keeps every feature of the single-file production site: guide, procedure, universities, Réviser (planning, Pomodoro, tasks, journey map, sounds), Communauté, REOBOT, Rou7i and the visual effects.

## What lives where

| Changes often → edit in Supabase (no redeploy) | Rarely changes → in the code |
| --- | --- |
| Procedure 2027 steps, dates and confirmation status (`procedure_steps`) | Page layouts, À propos, Infos cards, Marché |
| Universities and their notice links (`universities`) | Rou7i messages, quotes, focus tips |
| Guide A à Z chapters and FAQ (`guide_chapters`, `faq_items`) | REOBOT language rules (Darija / French detection) |
| REOBOT answers (`reobot_kb`) | Privacy notice |
| Short texts: home note, guide badge, 2027 notice, procedure callout (`site_texts`) | |
| Community posts and moderation (`community_posts`) | |

If Supabase is unreachable, the app falls back to the content bundled in `src/content/`, so pages never come up empty.

## Setup

1. Create a Supabase project (EU region recommended).
2. In the SQL editor, run `supabase/migrations/20261202000000_init.sql`, then `supabase/seed.sql`
   (or with the CLI: `supabase link` then `supabase db push`, and run the seed once).
3. Google sign-in: Supabase → Authentication → Providers → Google (client ID and secret from Google Cloud console).
   Add your site URL(s) under Authentication → URL Configuration (Site URL and Redirect URLs, e.g. `https://your-domain/**`).
4. Copy `.env.example` to `.env` and fill in the project URL and anon key.
5. `npm install` then `npm run dev`.

## Deploy on Netlify

- Build command `npm run build`, publish directory `dist` (already in `netlify.toml`).
- Environment variables: `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY` (optional: `VITE_GOOGLE_CLIENT_ID` for Google sign-in on our own domain, `VITE_REOBOT_ENDPOINT`, `VITE_REOBOT_DOC_ENDPOINT`).
- Custom domain (OVHcloud): add the domain in Netlify, then point the DNS at Netlify as Netlify instructs. Add the final domain to Supabase redirect URLs and Google OAuth authorised origins.
- Old links like `https://site/#reviser` redirect to the new pages automatically.

## Day-to-day editing (Supabase dashboard → Table Editor)

- **Confirm a procedure date:** `procedure_steps` → set `date_label` (e.g. "15 mars 2027"), `status` = `confirmed`, `status_label` (e.g. "Confirmé par le communiqué officiel"). The progress bar updates by itself.
- **Moderate the community:** `community_posts` → filter `status = pending` → set `approved` or `rejected`. For a question, fill `answer` to publish a reply. Site reviews (`kind = review`) are only visible to you.
- **Hide something without deleting it:** set `published = false`.
- **Guide text format:** one paragraph per line; `- ` bullet, `1. ` numbered item, `Étape 2 – …` heading, a line starting with `⚠️` is a warning box.

## Réo announcements (auto-detected)

- `scan-reo` (Supabase Edge Function, `supabase/functions/scan-reo`) reads each row of `announcement_sources`: university news pages, pages dedicated to Réo, and the DGET (ISET) site. New links whose title or URL mentions réorientation / REO / إعادة التوجيه become `pending` rows in `announcements`. On a page dedicated to Réo every new link counts; the first scan of such a page only records what is already there.
- pg_cron runs it every 2 hours in February–April and July–September, every 6 hours otherwise. The shared secret lives in Vault (`reo_scan_secret`). Run it by hand in the SQL editor: `select public.run_reo_scan();`
- **Review:** open `/admin` and sign in with Google. Only accounts listed in `admins` see data:
  `insert into public.admins (user_id) select id from auth.users where email = 'her@email';` (she must have signed in once).
  Publish, reject or take down announcements; a source failing 3 times in a row is flagged, and sources can be paused.
- Approved announcements show at the top of the Universités page: the upcoming session first, then "Documents des sessions précédentes" grouped by year (the year is read from the title or link). Each block is hidden when empty.
- Paused for now (they time out from Supabase's servers, likely blocking foreign IPs): El Manar, Sousse, Monastir, Sfax, Gabès, Gafsa and the DGET.
- Add a source: insert into `announcement_sources` (`parser` = `links` with a `link_pattern` regex, `wp_json`, `rss` or `dget`; `require_keyword` = false for Réo-only pages).
- Tests: `npm test`

## Data and privacy

- Guests: everything stays in the browser (same localStorage keys as the old site, so existing users keep their data).
- Signed in: Réviser data is also stored in `user_data` and follows the user across devices (newest copy wins).
- REOBOT history stays on the device. Rou7i stores nothing.
- Row Level Security is on for every table; users can only read their own study data and posts, and can only create pending posts.

## Project layout

- `src/markup/` – page markup generated from the production HTML (styles: `src/styles/legacy.css`).
- `src/legacy/` – the production app's interactive modules, ported as-is (Réviser, REOBOT, Rou7i, effects).
- `src/features/` – React components: content loading, guide, procedure, universities, community.
- `src/app/` – layout, auth, theme, toast. `src/lib/` – Supabase client, synced storage, routes.
- `supabase/` – schema migration and seed. `scripts/generate-seed.mjs` rebuilds the seed from `src/content/`.

## Anti-abuse (free tier)

- **Database** (`20261214000000_anti_abuse.sql`): visitors can only read; posts are limited to 1 per 8 s, 20 per day and 5 waiting for review per user, and 200 per hour site-wide. Study data: max 50 keys per user, 64 KB per value. Tune the numbers in `security_settings` (Table Editor).
- **CDN cache**: public data (content, approved announcements, approved posts) is served by the Netlify function `public-content` and cached at Netlify's CDN for 5 minutes, so visits don't hit Supabase. Edits in Supabase show up within ~5 minutes.
- **Turnstile** (Cloudflare, free) on the community forms:
  1. Cloudflare dashboard → Turnstile → Add widget: hostnames `chouflireo.com`, `www.chouflireo.com`, `chouflireo.netlify.app`; mode **Managed**.
  2. Netlify → Site configuration → Environment variables: `VITE_TURNSTILE_SITE_KEY` = the site key, then redeploy.
  3. Supabase → Edge Functions → Secrets: `TURNSTILE_SECRET_KEY` = the secret key.
  4. Test a post, then in `security_settings` set `turnstile_required = true` so the database refuses posts without a fresh check.
- **Headers**: see `netlify.toml` (HSTS, no framing, nosniff, long cache for hashed assets).
