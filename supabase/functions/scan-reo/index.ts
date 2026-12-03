// scan-reo: reads every active announcement source, keeps new links about réorientation and stores them as pending.
// Called by pg_cron (see migration 20261203000100_reo_scan_cron.sql) with the x-scan-secret header (stored in Vault).
import { createClient } from 'npm:@supabase/supabase-js@2'
import { extractLinks, matchReo, parseDget, parseRss, parseWpJson, type Item } from './parse.ts'

type Source = {
  id: number; name: string; url: string; parser: 'links' | 'wp_json' | 'rss' | 'dget'
  link_pattern: string | null; require_keyword: boolean; last_ok_at: string | null; fail_count: number
}

const UA = 'Mozilla/5.0 (compatible; ChoufliReoBot/1.0; +https://chouflireo.netlify.app)'
const db = createClient(Deno.env.get('SUPABASE_URL')!, Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!, { auth: { persistSession: false } })

async function fetchText(url: string): Promise<{ status: number; body: string }> {
  const res = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Language': 'fr,ar;q=0.8' }, redirect: 'follow', signal: AbortSignal.timeout(40_000) })
  return { status: res.status, body: await res.text() }
}

function parse(s: Source, body: string): Item[] {
  switch (s.parser) {
    case 'wp_json': return parseWpJson(body)
    case 'rss': return parseRss(body)
    case 'dget': return parseDget(body, s.url)
    default: return extractLinks(body, s.url, s.link_pattern)
  }
}

async function scan(s: Source) {
  const now = new Date().toISOString()
  try {
    const { status, body } = await fetchText(s.url)
    if (status >= 400) throw Object.assign(new Error(`HTTP ${status}`), { status })
    const items = parse(s, body).filter((i) => /^https?:/.test(i.url))
    if (!items.length) throw Object.assign(new Error('no links found (page layout changed?)'), { status })

    const { data: seenRows, error: seenErr } = await db.from('announcement_seen').select('url').eq('source_id', s.id)
    if (seenErr) throw seenErr
    const seen = new Set(seenRows!.map((r) => r.url))
    const fresh = items.filter((i) => !seen.has(i.url))
    if (fresh.length) {
      const { error } = await db.from('announcement_seen').upsert(fresh.map((i) => ({ source_id: s.id, url: i.url })), { onConflict: 'source_id,url', ignoreDuplicates: true })
      if (error) throw error
    }

    // First successful scan of a page dedicated to Réo only records a baseline: its old links are not news.
    const baseline = !s.last_ok_at
    const found = fresh.flatMap((i) => {
      const kw = matchReo(i.title, i.url)
      if (kw) return [{ ...i, kw }]
      if (!s.require_keyword && !baseline) return [{ ...i, kw: 'page Réo' }]
      return []
    })
    if (found.length) {
      const { error } = await db.from('announcements').upsert(
        found.map((i) => ({ source_id: s.id, source_name: s.name.replace(/ \(page Réo\)$/, ''), title: i.title, url: i.url, published_at: i.publishedAt ?? null, matched_keyword: i.kw })),
        { onConflict: 'url', ignoreDuplicates: true })
      if (error) throw error
    }
    await db.from('announcement_sources').update({ last_checked_at: now, last_ok_at: now, last_status: status, last_error: null, fail_count: 0, last_found: found.length, updated_at: now }).eq('id', s.id)
    return { source: s.name, ok: true, status, links: items.length, new: fresh.length, found: found.length, baseline }
  } catch (e) {
    const err = e as Error & { status?: number }
    const msg = (err.name === 'TimeoutError' ? 'timeout' : err.message || String(e)).slice(0, 300)
    await db.from('announcement_sources').update({ last_checked_at: now, last_status: err.status ?? null, last_error: msg, fail_count: s.fail_count + 1, updated_at: now }).eq('id', s.id)
    return { source: s.name, ok: false, error: msg }
  }
}

Deno.serve(async (req) => {
  const given = req.headers.get('x-scan-secret')
  const { data: ok } = given ? await db.rpc('reo_scan_secret_ok', { s: given }) : { data: false }
  if (!ok) return new Response('Unauthorized', { status: 401 })
  const { data, error } = await db.from('announcement_sources').select('id,name,url,parser,link_pattern,require_keyword,last_ok_at,fail_count').eq('active', true).order('id')
  if (error) return Response.json({ error: error.message }, { status: 500 })
  const sources = data as Source[]
  // One request per source, all at once: hosts differ, and the run must stay well under the function's time limit.
  const results = await Promise.all(sources.map(scan))
  return Response.json({ at: new Date().toISOString(), results })
})
