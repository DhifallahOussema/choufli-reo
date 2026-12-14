// Public, read-only site data in one cached response: content tables, approved announcements, approved community posts.
// Netlify's CDN keeps it for 5 minutes (durable cache, shared by all visitors), so page views don't each hit Supabase.
// Only the anon key is used, so it returns exactly what RLS already shows to any visitor.
const TABLES: Record<string, string> = {
  guide_chapters: 'select=*&published=eq.true&order=sort_order',
  faq_items: 'select=*&published=eq.true&order=sort_order',
  universities: 'select=*&published=eq.true&order=sort_order',
  procedure_steps: 'select=*&published=eq.true&order=step_no',
  reobot_kb: 'select=*&published=eq.true&order=sort_order',
  site_texts: 'select=key,value',
  announcements: 'select=id,title,url,source_name,published_at,detected_at,status,matched_keyword&status=eq.approved&order=detected_at.desc&limit=60',
  community_posts: 'select=id,kind,body,display_name,answer,status,author_id,created_at&status=eq.approved&kind=in.(question,experience)&order=created_at.desc&limit=100',
}

export default async (req: Request) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') return new Response(null, { status: 405 })
  const url = process.env.VITE_SUPABASE_URL
  const key = process.env.VITE_SUPABASE_ANON_KEY
  if (!url || !key) return new Response('not configured', { status: 503, headers: { 'Cache-Control': 'no-store' } })
  try {
    const entries = await Promise.all(Object.entries(TABLES).map(async ([t, q]) => {
      const r = await fetch(`${url}/rest/v1/${t}?${q}`, { headers: { apikey: key, Authorization: `Bearer ${key}` }, signal: AbortSignal.timeout(8000) })
      if (!r.ok) throw new Error(`${t}: ${r.status}`)
      return [t, await r.json()] as const
    }))
    return new Response(JSON.stringify(Object.fromEntries(entries)), {
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Cache-Control': 'public, max-age=60',
        'Netlify-CDN-Cache-Control': 'public, durable, s-maxage=300, stale-while-revalidate=86400',
      },
    })
  } catch {
    return new Response('upstream error', { status: 502, headers: { 'Cache-Control': 'no-store' } })
  }
}
