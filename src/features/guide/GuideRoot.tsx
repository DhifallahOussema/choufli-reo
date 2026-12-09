import { useRef, useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { useContent } from '../content/ContentProvider'
import { reducedMotion } from '../../lib/storage'

/** Renders the guide's light text format: "- " bullets, "1. " lists, "Étape n" headings, "⚠️" warnings. */
function Rich({ text }: { text: string }) {
  const out: ReactNode[] = []
  let list: { kind: 'ul' | 'ol'; items: string[] } | null = null
  const flush = () => {
    if (!list) return
    const Tag = list.kind
    out.push(<Tag key={out.length}>{list.items.map((t, i) => <li key={i} dir="auto">{t}</li>)}</Tag>)
    list = null
  }
  for (const line of text.split('\n')) {
    const x = line.trim()
    if (!x) { flush(); continue }
    let m: RegExpMatchArray | null
    if ((m = x.match(/^- (.*)/))) {
      if (list?.kind !== 'ul') { flush(); list = { kind: 'ul', items: [] } }
      list.items.push(m[1])
    } else if ((m = x.match(/^(\d)\. (.*)/))) {
      if (list?.kind !== 'ol') { flush(); list = { kind: 'ol', items: [] } }
      list.items.push(m[2])
    } else {
      flush()
      const k = out.length
      if (/^(Étape \d|\d –)/.test(x)) out.push(<h4 key={k} dir="auto">{x}</h4>)
      else if (x.startsWith('⚠️')) out.push(<p key={k} className="warn" dir="auto">{x}</p>)
      else out.push(<p key={k} dir="auto">{x}</p>)
    }
  }
  flush()
  return <>{out}</>
}

export default function GuideRoot() {
  const { chapters, faq, texts } = useContent()
  const notice = { title: texts.guide_notice_title, body: texts.guide_notice_body }
  const [open, setOpen] = useState<boolean[]>(() => chapters.map((_, i) => i < 2))
  const refs = useRef<(HTMLDetailsElement | null)[]>([])
  const goTo = (i: number) => {
    setOpen((o) => o.map((v, j) => (j === i ? true : v)))
    refs.current[i]?.scrollIntoView({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'start' })
  }
  return (
    <>
      <p><span className="badge">{texts.guide_badge}</span></p>
      <div className="toc" role="navigation" aria-label="Sommaire">
        <b>Sommaire</b>
        {chapters.map((c, i) => <button key={i} type="button" dir="auto" onClick={() => goTo(i)}>{c.title}</button>)}
      </div>
      {chapters.map((c, i) => (
        <details key={i} className="card" open={open[i]} ref={(el) => { refs.current[i] = el }}
          onToggle={(e) => { const v = e.currentTarget.open; setOpen((o) => o.map((x, j) => (j === i ? v : x))) }}>
          <summary dir="auto"><b>{c.title}</b></summary>
          <Rich text={c.body} />
          {c.ctaUniversities && <p><Link className="btn sm" to="/universites">Découvrir les universités &amp; leurs anciens avis</Link></p>}
        </details>
      ))}
      <details className="card" open>
        <summary dir="auto"><b>❓ FAQ</b></summary>
        {faq.map((q, i) => (
          <details key={i} className="faq"><summary dir="auto">{q.q}</summary><p dir="auto">{q.a}</p></details>
        ))}
      </details>
      <div className="card hl">
        <h3 dir="auto">{notice.title}</h3>
        <Rich text={notice.body} />
        <p><a href="https://www.mes.tn" target="_blank" rel="noopener">https://www.mes.tn</a></p>
      </div>
      <div className="card hl">
        <h3 dir="auto">🏛️ Tu cherches une université ?</h3>
        <p dir="auto">تحب تشوف الجامعات اللي تنظّم مناظرات Réorientation وتطّلع على les anciens avis متاعهم؟</p>
        <p dir="auto">اكتشف الجامعات، المواقع الرسمية والبلاغات السابقة في صفحة واحدة.</p>
        <p><Link className="btn" to="/universites">Découvrir les universités</Link></p>
      </div>
    </>
  )
}
