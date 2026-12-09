import { createContext, useContext, useEffect, useState, type ReactNode } from 'react'
import { supabase } from '../../lib/supabase'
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

async function load(): Promise<Content | null> {
  if (!supabase) return null
  const q = (t: string, order: string) => supabase!.from(t).select('*').eq('published', true).order(order)
  const [ch, fq, un, st, kb, tx] = await Promise.all([
    q('guide_chapters', 'sort_order'), q('faq_items', 'sort_order'), q('universities', 'sort_order'),
    q('procedure_steps', 'step_no'), q('reobot_kb', 'sort_order'), supabase.from('site_texts').select('key,value'),
  ])
  if ([ch, fq, un, st, kb, tx].some((r) => r.error)) return null
  return {
    chapters: ch.data!.length ? ch.data!.map((r) => ({ title: r.title, body: r.body, ctaUniversities: r.cta_universities })) : fallback.chapters,
    faq: fq.data!.length ? fq.data!.map((r) => ({ q: r.question, a: r.answer })) : fallback.faq,
    universities: un.data!.length ? un.data!.map((r) => ({ name: r.name, icon: r.icon, siteUrl: r.site_url, noticeUrl: r.notice_url, noticeLabel: r.notice_label })) : fallback.universities,
    steps: st.data!.length ? st.data! : fallback.steps,
    kb: kb.data!.length ? kb.data! : fallback.kb,
    texts: { ...fallback.texts, ...Object.fromEntries(tx.data!.map((r) => [r.key, r.value])) },
  }
}

export function ContentProvider({ children }: { children: ReactNode }) {
  const [content, setContent] = useState(fallback)
  useEffect(() => {
    load().then((c) => { if (c) { setContent(c); setKb(c.kb); setReobotDocs(c) } }).catch(() => { /* keep fallback */ })
  }, [])
  return <Ctx.Provider value={content}>{children}</Ctx.Provider>
}
