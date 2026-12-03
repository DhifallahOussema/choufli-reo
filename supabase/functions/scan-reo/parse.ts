/** Pure helpers for scan-reo: link extraction, feed parsing and réorientation keyword matching. No I/O here. */

export type Item = { url: string; title: string; publishedAt?: string }

/** Lowercase, no accents, no Arabic diacritics/tatweel, unified alef and ta marbuta. */
export function normalize(s: string): string {
  return s
    .normalize('NFD').replace(/[̀-ͯ]/g, '')
    .replace(/[ً-ٰٟـ]/g, '')
    .replace(/[إأآٱ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي')
    .toLowerCase()
}

/** Keywords on normalized text. Slug forms are how the CCK sites transliterate إعادة التوجيه in URLs. */
const KEYWORDS: [RegExp, string][] = [
  [/re-?orientation/, 'réorientation'],
  [/\breo\b/, 'REO'],
  [/اعاده\s*(ال)?توجيه/, 'إعادة التوجيه'],
  [/aaaad-?(al)?t[ow]gyh/, 'إعادة التوجيه (slug)'],
]
/** Posts that mention a keyword but are not about the contest itself. */
const EXCLUDE = [/plan d.?orientation strategique/]

export function safeDecode(s: string): string {
  try { return decodeURIComponent(s) } catch { return s }
}

/** Returns the matched keyword label, or null. Looks at the title and the decoded URL. */
export function matchReo(title: string, url: string): string | null {
  const text = normalize(`${title} ${safeDecode(url).replace(/[-_/]+/g, ' ')} ${safeDecode(url)}`)
  if (EXCLUDE.some((r) => r.test(text))) return null
  for (const [re, label] of KEYWORDS) if (re.test(text)) return label
  return null
}

const ENTITIES: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', eacute: 'é', egrave: 'è', agrave: 'à', ecirc: 'ê', ccedil: 'ç', rsquo: '’', laquo: '«', raquo: '»' }
export function decodeEntities(s: string): string {
  return s
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(+n))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&([a-z]+);/gi, (m, n) => ENTITIES[n.toLowerCase()] ?? m)
}
export const stripTags = (s: string) => decodeEntities(s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, '').replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim()

const GENERIC = /^(lire la suite|lire l.?actualite|lire plus|voir plus|en savoir plus|read more|plus|details?|>|»|اقرا المزيد|المزيد|التفاصيل)$/

/** Turns the last path segment into readable text when nothing better exists. */
function titleFromUrl(url: string): string {
  const seg = safeDecode(new URL(url).pathname.split('/').filter(Boolean).pop() ?? url)
  return seg.replace(/\.(pdf|html?|php)$/i, '').replace(/^\d+[-_]?/, '').replace(/[-_]+/g, ' ').trim() || url
}

/**
 * All <a href> on a page, resolved to absolute URLs, one item per URL.
 * The title is the longest non-generic anchor text (or title attribute); else the nearest heading before the link; else the slug.
 */
export function extractLinks(html: string, base: string, pattern?: string | null): Item[] {
  const re = pattern ? new RegExp(pattern, 'i') : null
  const byUrl = new Map<string, { texts: string[]; at: number }>()
  const aRe = /<a\b([^>]*)>([\s\S]*?)<\/a>/gi
  let m: RegExpExecArray | null
  while ((m = aRe.exec(html))) {
    const href = /href\s*=\s*(["'])(.*?)\1/i.exec(m[1])?.[2]?.trim()
    if (!href || /^(#|javascript:|mailto:|tel:)/i.test(href)) continue
    let abs: string
    try { abs = new URL(decodeEntities(href), base).href.split('#')[0] } catch { continue }
    if (!/^https?:/.test(abs) || abs === base) continue
    if (re && !re.test(abs)) continue
    const attrTitle = /title\s*=\s*(["'])(.*?)\1/i.exec(m[1])?.[2]
    const text = stripTags(m[2]) || (attrTitle ? decodeEntities(attrTitle) : '')
    const e = byUrl.get(abs) ?? { texts: [], at: m.index }
    if (text) e.texts.push(text)
    byUrl.set(abs, e)
  }
  const items: Item[] = []
  for (const [url, { texts, at }] of byUrl) {
    let title = texts.filter((t) => !GENERIC.test(normalize(t))).sort((a, b) => b.length - a.length)[0]
    if (!title) {
      const before = html.slice(Math.max(0, at - 1500), at)
      const heads = [...before.matchAll(/<h[1-6][^>]*>([\s\S]*?)<\/h[1-6]>/gi)]
      title = heads.length ? stripTags(heads[heads.length - 1][1]) : ''
    }
    items.push({ url, title: (title || titleFromUrl(url)).slice(0, 300) })
  }
  return items
}

/** WordPress REST API list (/wp-json/wp/v2/posts). */
export function parseWpJson(body: string): Item[] {
  const posts = JSON.parse(body) as { date?: string; link: string; title?: { rendered?: string } }[]
  return posts.map((p) => ({ url: p.link, title: stripTags(p.title?.rendered ?? '') || p.link, publishedAt: p.date }))
}

/** RSS 2.0 items. */
export function parseRss(xml: string): Item[] {
  const tag = (s: string, t: string) => {
    const v = new RegExp(`<${t}[^>]*>([\\s\\S]*?)</${t}>`, 'i').exec(s)?.[1] ?? ''
    return stripTags(v.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1'))
  }
  return [...xml.matchAll(/<item\b[\s\S]*?<\/item>/gi)].map(([s]) => {
    const d = tag(s, 'pubDate')
    return { url: tag(s, 'link'), title: tag(s, 'title'), publishedAt: d && !isNaN(Date.parse(d)) ? new Date(d).toISOString() : undefined }
  }).filter((i) => i.url)
}

/** Small stable hash, used to give DGET text-only announcements their own URL fragment. */
export function hash(s: string): string {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) }
  return (h >>> 0).toString(36)
}

/** DGET annonce.php: text cards (date, title, content) with no per-card link. The title carries a snippet of the text for matching. */
export function parseDget(html: string, pageUrl: string): Item[] {
  return [...html.matchAll(/<article class="announcement-card"[\s\S]*?<\/article>/gi)].map(([card]) => {
    const date = stripTags(/announcement-date"[^>]*>([\s\S]*?)<\/div>/i.exec(card)?.[1] ?? '')
    const head = stripTags(/announcement-title"[^>]*>([\s\S]*?)<\/h2>/i.exec(card)?.[1] ?? '')
    const body = stripTags(/announcement-content"[^>]*>([\s\S]*?)<\/div>/i.exec(card)?.[1] ?? '')
    const iso = date && !isNaN(Date.parse(date.replace(' ', 'T'))) ? new Date(date.replace(' ', 'T') + '+01:00').toISOString() : undefined
    const title = (head + (body ? ' – ' + body : '')).slice(0, 300)
    return { url: `${pageUrl}#a-${hash(date + head + body)}`, title, publishedAt: iso }
  }).filter((i) => i.title)
}
