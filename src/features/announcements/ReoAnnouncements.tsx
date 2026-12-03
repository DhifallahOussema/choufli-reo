import { useEffect, useState } from 'react'
import { formatDate, loadApproved, shownDate, type Announcement } from './announcements'
import { splitBySession } from './group'

function List({ items }: { items: Announcement[] }) {
  return (
    <ul style={{ paddingInlineStart: '1.2rem', margin: 0, display: 'grid', gap: '.5rem' }}>
      {items.map((a) => (
        <li key={a.id}>
          <a href={a.url} target="_blank" rel="noopener" dir="auto">{a.title}</a>
          <div className="cap">{a.source_name ? `${a.source_name} · ` : ''}{formatDate(shownDate(a))}</div>
        </li>
      ))}
    </ul>
  )
}

/**
 * Official Réo announcements found on university sites, once approved in /admin.
 * New-session ones first; documents from earlier sessions (e.g. 2026) below, by year. Each block is hidden when empty.
 */
export default function ReoAnnouncements() {
  const [items, setItems] = useState<Announcement[]>([])
  useEffect(() => { loadApproved(60).then(setItems).catch(() => {}) }, [])
  if (!items.length) return null
  const { sessionYear, current, earlier } = splitBySession(items)
  return (
    <>
      {current.length > 0 && (
        <div className="card" dir="ltr">
          <h3 dir="auto">📢 Derniers avis Réo {sessionYear}</h3>
          <p className="cap" dir="auto">Liens vers les annonces officielles des universités. Vérifie toujours les détails sur le site officiel.</p>
          <List items={current} />
        </div>
      )}
      {earlier.length > 0 && (
        <div className="card" dir="ltr">
          <h3 dir="auto">📂 Documents des sessions précédentes</h3>
          <p className="cap" dir="auto">Avis, listes et résultats officiels des anciennes sessions, à consulter comme référence seulement.</p>
          {earlier.map(([year, list]) => (
            <details key={year} open={year === earlier[0][0]} style={{ marginTop: '.6rem' }}>
              <summary><b>Session {year}</b> ({list.length})</summary>
              <div style={{ marginTop: '.5rem' }}><List items={list} /></div>
            </details>
          ))}
        </div>
      )}
    </>
  )
}
