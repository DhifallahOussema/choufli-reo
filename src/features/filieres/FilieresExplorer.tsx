import { useDeferredValue, useMemo, useState } from 'react'
import { FILIERES_SESSION, RAW_FILIERES } from '../../content/filieres'
import { countRows, filterUniversities, parseUniversity } from './parse'
import './filieres.css'

const ALL = RAW_FILIERES.map(parseUniversity)
const TOTAL = countRows(ALL)

export default function FilieresExplorer() {
  const [q, setQ] = useState('')
  const [uni, setUni] = useState('')
  const query = useDeferredValue(q)
  const shown = useMemo(() => filterUniversities(ALL, query, uni), [query, uni])
  const n = countRows(shown)
  const filtering = query.trim() !== '' || uni !== ''

  return (
    <>
      <h2 dir="auto">🎓 Filières &amp; épreuves – Réo</h2>
      <p dir="auto"><b>هوني تلقى الاختصاصات المفتوحة في Réo حسب كل جامعة، مع مواد الاختبار والضوارب متاعهم.</b></p>
      <div className="card">
        <p dir="auto">لوّج على اختصاص، مؤسسة، مادة (مثلاً «رياضيات») ولا رقم اختصاص ISET.</p>
        <p className="warn" dir="auto">Attention : المعطيات هاذي متاع دورة {FILIERES_SESSION} (مارس) وموجودة كمرجع فقط. الاختصاصات والمواد والضوارب متاع 2027 <b lang="fr" dir="ltr">non confirmées</b> حتى يصدر البلاغ الرسمي الجديد.</p>
      </div>

      <div className="fil-bar" role="search">
        <input type="search" dir="auto" value={q} onChange={(e) => setQ(e.target.value)}
          placeholder="اختصاص، مؤسسة، مادة… / spécialité, matière…" aria-label="Rechercher une filière, un établissement ou une matière" />
        <select value={uni} onChange={(e) => setUni(e.target.value)} aria-label="Filtrer par université">
          <option value="">كل الجامعات · Toutes</option>
          {ALL.map((u) => <option key={u.id} value={u.id}>{u.ar}</option>)}
        </select>
      </div>
      <p className="cap" aria-live="polite" dir="auto">{n} / {TOTAL} اختصاص</p>

      {shown.map((u) => (
        <details key={u.id + (filtering ? ':f' : '')} className="fil-uni" open={filtering}>
          <summary>
            <span className="fil-uni-n">{u.ar}</span>
            <span className="fil-uni-fr" lang="fr" dir="ltr">{u.fr}</span>
            <span className="fil-count">{countRows([u])}</span>
          </summary>
          {u.sections.map((s) => (
            <section key={s.title} className="fil-sec">
              <h3>{s.title}</h3>
              <ul>
                {s.rows.map((r, i) => (
                  <li key={i} className="fil-row">
                    <div className="fil-name">
                      {r.name}
                      {r.code && <span className="fil-code" dir="ltr" title="Code de la spécialité">{r.code}</span>}
                    </div>
                    {r.inst && <div className="fil-inst">{r.inst}</div>}
                    {r.tests.length > 0 && (
                      <ul className="fil-tests" aria-label="مواد الاختبار">
                        {r.tests.map((t, j) => (
                          <li key={j}>{t.subject}{t.coef != null && <b title="الضارب"> ×{t.coef}</b>}</li>
                        ))}
                      </ul>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
          {!query.trim() && u.notes.length > 0 && (
            <ul className="fil-notes">{u.notes.map((t, i) => <li key={i}>{t}</li>)}</ul>
          )}
        </details>
      ))}
      <p hidden={n > 0} dir="auto">ما لقينا حتى اختصاص. Aucun résultat.</p>
      <p className="cap" dir="auto">Les filières, épreuves et coefficients sont donnés à titre indicatif d’après les avis de la session {FILIERES_SESSION}. Vérifiez toujours les nouvelles annonces des universités pour la session 2027.</p>
    </>
  )
}
