import { useState } from 'react'
import { useContent } from '../content/ContentProvider'

/** Accent-insensitive, case-insensitive match, like the original search. */
export const normalize = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

export default function UniversityDirectory() {
  const [q, setQ] = useState('')
  const needle = normalize(q.trim())
  const shown = useContent().universities.filter((u) => normalize(u.name).includes(needle))
  return (
    <>
      <p>
        <input type="search" placeholder="Rechercher une université..." aria-label="Rechercher une université" dir="auto"
          style={{ width: '100%', maxWidth: '28rem' }} value={q} onChange={(e) => setQ(e.target.value)} />
      </p>
      <div className="ugrid">
        {shown.map((u) => (
          <div key={u.name} className="card uc" dir="ltr">
            <div className="ic" aria-hidden="true">{u.icon}</div>
            <h3>{u.name}</h3>
            <a className="btn sm" href={u.siteUrl} target="_blank" rel="noopener">🌐 Site officiel</a>
            <a className="btn sm alt" href={u.noticeUrl} target="_blank" rel="noopener">{u.noticeLabel}</a>
          </div>
        ))}
      </div>
      <p hidden={shown.length > 0} dir="auto">Aucune université trouvée.</p>
    </>
  )
}
