import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
import { getPublicData } from '../../lib/publicData'
import guide from '../../content/guide.json'
import dynamic from '../../content/dynamic.json'
import { RAW_FILIERES } from '../../content/filieres'
import { parseUniversity } from '../filieres/parse'
import { buildGuideIndex, findFilieres, searchGuide } from '../reobot/retrieve'

/** Content Ouss can change in Supabase without a redeploy. Bundled JSON is the offline fallback. */
export type Content = {
  chapters: { title: string; body: string; ctaUniversities: boolean }[]
  faq: { q: string; a: string }[]
  universities: { name: string; icon: string; siteUrl: string; noticeUrl: string; noticeLabel: string }[]
  steps: { step_no: number; title: string; date_label: string; description: string; status: string; status_label: string }[]
  kb: { pattern: string; flags: string; answer: string }[]
  texts: Record<string, string>
}

const fallback: Content = {
  chapters: guide.chapters,
  faq: guide.faq,
  universities: guide.universities,
  steps: dynamic.steps,
  kb: dynamic.kb,
  texts: { ...dynamic.texts, guide_notice_title: guide.notice.title, guide_notice_body: guide.notice.body },
}

const Ctx = createContext<Content>(fallback)
export const useContent = () => useContext(Ctx)

export function setKb(kb: Content['kb']) {
  window.REO_KB = kb.flatMap((k) => { try { return [[new RegExp(k.pattern, k.flags), k.answer] as [RegExp, string]] } catch { return [] } })
}
setKb(fallback.kb)

/** REOBOT local search over the guide (refreshed with Supabase content) and the 2026 filières data. */
const UNIS = RAW_FILIERES.map(parseUniversity)
function setReobotDocs(c: Pick<Content, 'faq' | 'chapters'>) {
  const index = buildGuideIndex(c)
  window.REO_LOCAL = { filiere: (q) => findFilieres(q, UNIS), guide: (q) => searchGuide(q, index) }
}
setReobotDocs(fallback)

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Row = any
/** Maps the content tables to the app's shape; an empty table keeps the bundled fallback. */
function toContent(r: { ch: Row[]; fq: Row[]; un: Row[]; st: Row[]; kb: Row[]; tx: Row[] }): Content {
  return {
    chapters: r.ch.length ? r.ch.map((x) => ({ title: x.title, body: x.body, ctaUniversities: x.cta_universities })) : fallback.chapters,
    faq: r.fq.length ? r.fq.map((x) => ({ q: x.question, a: x.answer })) : fallback.faq,
    universities: r.un.length ? r.un.map((x) => ({ name: x.name, icon: x.icon, siteUrl: x.site_url, noticeUrl: x.notice_url, noticeLabel: x.notice_label })) : fallback.universities,
    steps: r.st.length ? r.st : fallback.steps,
    kb: r.kb.length ? r.kb : fallback.kb,
    texts: { ...fallback.texts, ...Object.fromEntries(r.tx.map((x) => [x.key, x.value])) },
  }
}

async function load(): Promise<Content | null> {
  // 1. CDN-cached copy (no database hit for most visitors).
  const p = await getPublicData()
  if (p) return toContent({ ch: p.guide_chapters, fq: p.faq_items, un: p.universities, st: p.procedure_steps, kb: p.reobot_kb, tx: p.site_texts })
  // 2. Direct from Supabase (local dev, or if the function is down).
  if (!supabase) return null
  const q = (t: string, order: string) => supabase!.from(t).select('*').eq('published', true).order(order)
  const [ch, fq, un, st, kb, tx] = await Promise.all([
    q('guide_chapters', 'sort_order'), q('faq_items', 'sort_order'), q('universities', 'sort_order'),
    q('procedure_steps', 'step_no'), q('reobot_kb', 'sort_order'), supabase.from('site_texts').select('key,value'),
  ])
  if ([ch, fq, un, st, kb, tx].some((r) => r.error)) return null
  return toContent({ ch: ch.data!, fq: fq.data!, un: un.data!, st: st.data!, kb: kb.data!, tx: tx.data! })
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(fallback)
  useEffect(() => {
    load().then((c) => { if (c) { setContent(c); setKb(c.kb); setReobotDocs(c) } }).catch(() => { /* keep fallback */ })
  }, [])
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>
}
