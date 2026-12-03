import { useCallback, useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { GoogleButton, useAuth } from '../../app/Auth'
import { useToast } from '../../app/Toast'
import { byNewest, formatDate, isAdmin, loadAdmin, setSourceActive, setStatus, shownDate, type Announcement, type Source } from './announcements'

const TABS = [['pending', 'À valider'], ['approved', 'Publiés'], ['rejected', 'Rejetés']] as const

/** /admin: approve or reject detected Réo announcements, and watch source health. Only rows in `admins` get data (RLS). */
export default function AdminPage() {
  const { user, ready, signIn, signOut } = useAuth()
  const toast = useToast()
  const [admin, setAdmin] = useState<boolean | null>(null)
  const [items, setItems] = useState<Announcement[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [tab, setTab] = useState<Announcement['status']>('pending')

  const refresh = useCallback(async () => {
    const r = await loadAdmin()
    setItems(r.items.sort(byNewest)); setSources(r.sources)
  }, [])
  useEffect(() => {
    if (!user) return
    isAdmin().then((ok) => { setAdmin(ok); if (ok) refresh() })
  }, [user, refresh])

  const review = async (a: Announcement, status: Announcement['status']) => {
    const { error } = await setStatus(a.id, status, user!.id)
    if (error) { toast('Action impossible. Réessaie.'); return }
    setItems((xs) => xs.map((x) => (x.id === a.id ? { ...x, status } : x)))
  }
  const toggle = async (s: Source) => {
    const { error } = await setSourceActive(s.id, !s.active)
    if (error) { toast('Action impossible. Réessaie.'); return }
    setSources((xs) => xs.map((x) => (x.id === s.id ? { ...x, active: !s.active } : x)))
  }

  let body
  if (!ready) body = <p>Chargement…</p>
  else if (!user) body = <div className="card"><p>Connecte-toi pour accéder à l’administration.</p><GoogleButton onError={(m) => m && toast(m)} fallback={<button className="btn" onClick={() => signIn()}>Se connecter avec Google</button>} /></div>
  else if (admin === null) body = <p>Vérification…</p>
  else if (!admin) body = <div className="card"><p>Ce compte n’a pas accès à l’administration.</p><button className="btn alt sm" onClick={() => signOut()}>Se déconnecter</button></div>
  else {
    const shown = items.filter((a) => a.status === tab)
    const broken = sources.filter((s) => s.active && s.fail_count >= 3)
    body = (
      <>
        {broken.length > 0 && <div className="card warn" role="alert"><b>⚠️ Sources en échec (3 fois de suite ou plus) :</b> {broken.map((s) => s.name).join(', ')}</div>}
        <div role="tablist" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '0 0 1rem' }}>
          {TABS.map(([k, label]) => (
            <button key={k} role="tab" aria-selected={tab === k} className={`btn sm${tab === k ? '' : ' alt'}`} onClick={() => setTab(k)}>
              {label} ({items.filter((a) => a.status === k).length})
            </button>
          ))}
        </div>
        {shown.length === 0 && <p>Rien ici pour le moment.</p>}
        {shown.map((a) => (
          <div key={a.id} className="card">
            <p style={{ margin: 0 }}><a href={a.url} target="_blank" rel="noopener" dir="auto"><b>{a.title}</b></a></p>
            <p className="cap">{a.source_name} · {formatDate(shownDate(a))} · mot-clé : {a.matched_keyword ?? '—'}</p>
            <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
              {a.status !== 'approved' && <button className="btn sm" onClick={() => review(a, 'approved')}>✅ Publier</button>}
              {a.status !== 'rejected' && <button className="btn sm alt" onClick={() => review(a, 'rejected')}>{a.status === 'approved' ? 'Retirer' : 'Rejeter'}</button>}
              {a.status === 'rejected' && <button className="btn sm alt" onClick={() => review(a, 'pending')}>Remettre à valider</button>}
            </div>
          </div>
        ))}
        <h3>Sources surveillées</h3>
        <div className="card" style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '.9rem' }}>
            <thead><tr><th align="left">Source</th><th align="left">Dernier succès</th><th align="left">État</th><th /></tr></thead>
            <tbody>
              {sources.map((s) => (
                <tr key={s.id} style={{ borderTop: '1px solid var(--bd)', opacity: s.active ? 1 : 0.55 }}>
                  <td><a href={s.url} target="_blank" rel="noopener">{s.name}</a></td>
                  <td>{s.last_ok_at ? formatDate(s.last_ok_at) : '—'}</td>
                  <td>{s.last_error ? `❌ ${s.last_error} (${s.fail_count}×)` : s.last_ok_at ? `✅ ${s.last_found} trouvé(s)` : 'En attente'}</td>
                  <td><button className="btn sm alt" onClick={() => toggle(s)}>{s.active ? 'Pause' : 'Activer'}</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>
    )
  }

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '1rem' }}>
      <p><Link to="/">← Retour au site</Link></p>
      <h2>Administration · Avis Réo</h2>
      {body}
    </main>
  )
}
