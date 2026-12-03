import { useEffect, useState } from 'react'
import { formatDate, loadApproved, shownDate, type Announcement } from './announcements'

/** Latest official Réo announcements found on university and DGET sites, after Roua approves them. Hidden when empty. */
export default function ReoAnnouncements() {
  const [items, setItems] = useState<Announcement[]>([])
  useEffect(() => { loadApproved().then(setItems).catch(() => {}) }, [])
  if (!items.length) return null
  return (
    <div className="card" dir="ltr">
      <h3 dir="auto">📢 Derniers avis Réo publiés</h3>
      <p className="cap" dir="auto">Liens vers les annonces officielles des universités et de la DGET. Vérifie toujours les détails sur le site officiel.</p>
      <ul style={{ paddingInlineStart: '1.2rem', margin: 0, display: 'grid', gap: '.5rem' }}>
        {items.map((a) => (
          <li key={a.id}>
            <a href={a.url} target="_blank" rel="noopener" dir="auto">{a.title}</a>
            <div className="cap">{a.source_name ? `${a.source_name} · ` : ''}{formatDate(shownDate(a))}</div>
          </li>
        ))}
      </ul>
    </div>
  )
}
