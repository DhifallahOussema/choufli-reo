/**
 * Public site data served by the Netlify function `public-content` and cached at the CDN (see netlify/functions).
 * One shared request per page load; null when it isn't available (local dev, function error),
 * in which case callers query Supabase directly as before.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Rows = any[]
export type PublicData = Record<'guide_chapters' | 'faq_items' | 'universities' | 'procedure_steps' | 'reobot_kb' | 'site_texts' | 'announcements' | 'community_posts', Rows>

const ENDPOINT = '/.netlify/functions/public-content'
let pending: Promise<PublicData | null> | null = null

export function getPublicData(): Promise<PublicData | null> {
  pending ??= fetch(ENDPOINT, { headers: { Accept: 'application/json' } })
    .then((r) => (r.ok && /json/.test(r.headers.get('content-type') ?? '') ? r.json() : null))
    .then((d) => (d && Array.isArray(d.site_texts) ? (d as PublicData) : null))
    .catch(() => null)
  return pending
}
