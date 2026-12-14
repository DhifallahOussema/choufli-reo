import { useCallback, useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import CommunityAdmin from '../admin/CommunityAdmin'
import { GoogleButton, useAuth } from '../../app/Auth'
import { useToast } from '../../app/Toast'
import { byNewest, formatDate, isAdmin, loadAdmin, loadStats, setSourceActive, setStatus, shownDate, type Announcement, type Source, type Stats } from './announcements'

const TABS = [['pending', 'À valider'], ['approved', 'Publiés'], ['rejected', 'Rejetés']] as const

function StatsCard({ s }: { s: Stats }) {
  const max = Math.max(1, ...s.signups_by_day.map((d) => d.n))
  const p = (k: string) => s.posts[k] ?? 0
  const cells: [string, number][] = [
    ['Comptes', s.users_total], ['Nouveaux (7 j)', s.users_7d], ['Nouveaux (30 j)', s.users_30d],
    ['Actifs (7 j)', s.active_7d], ['Actifs (30 j)', s.active_30d], ['Avec données Réviser', s.with_study_data],
    ['Posts à modérer', ['question', 'experience', 'review'].reduce((n, k) => n + p(k + ':pending'), 0)],
    ['Posts publiés', ['question', 'experience', 'review'].reduce((n, k) => n + p(k + ':approved'), 0)],
  ]
  return (
    <div className="card" aria-label="Statistiques">
      <h3 style={{ marginTop: 0 }}>Statistiques</h3>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(130px,1fr))', gap: '.6rem' }}>
        {cells.map(([l, n]) => <div key={l}><b style={{ fontSize: '1.5rem' }}>{n}</b><div className="cap">{l}</div></div>)}
      </div>
      <p className="cap" style={{ marginBottom: 4 }}>Inscriptions par jour (30 derniers jours)</p>
      <div role="img" aria-label="Graphique des inscriptions par jour" style={{ display: 'flex', alignItems: 'flex-end', gap: 2, height: 56 }}>
        {s.signups_by_day.map((d) => <span key={d.day} title={`${d.day} : ${d.n}`} style={{ flex: 1, height: `${Math.max(4, (d.n / max) * 100)}%`, background: 'var(--bd)', borderRadius: 2 }} />)}
      </div>
      <p className="cap">Chiffres agrégés uniquement : aucun nom, e-mail ou identifiant n’est affiché.</p>
    </div>
  )
}

/**
 * /admin: moderate community posts (questions, experiences, site reviews), approve or reject detected Réo announcements,
 * and watch source health. Only admins (public.is_admin(): `admins` or `admin_emails`) get data or can act (RLS).
 */
export default function AdminPage() {
  const { user, ready, signIn, signOut } = useAuth()
  const toast = useToast()
  const [admin, setAdmin] = useState<boolean | null>(null)
  const [items, setItems] = useState<Announcement[]>([])
  const [sources, setSources] = useState<Source[]>([])
  const [stats, setStats] = useState<Stats | null>(null)
  const [tab, setTab] = useState<Announcement['status']>('pending')
  const [params, setParams] = useSearchParams()
  const section = params.get('s') === 'avis' ? 'avis' : 'communaute'
  const [postsPending, setPostsPending] = useState<number | null>(null)

  const refresh = useCallback(async () => {
    const r = await loadAdmin()
    setItems(r.items.sort(byNewest)); setSources(r.sources)
  }, [])
  useEffect(() => {
    if (!user) return
    isAdmin().then((ok) => { setAdmin(ok); if (ok) { refresh(); loadStats().then(setStats) } })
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
    const pending = items.filter((a) => a.status === 'pending').length
    const broken = sources.filter((s) => s.active && s.fail_count >= 3)
    const sections = [['communaute', 'Communauté', postsPending ?? (stats && ['question', 'experience', 'review'].reduce((n, k) => n + (stats.posts[k + ':pending'] ?? 0), 0))], ['avis', 'Avis Réo', pending]] as const
    body = (
      <>
        {stats && <StatsCard s={stats} />}
        <nav aria-label="Sections" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '0 0 1rem' }}>
          {sections.map(([k, label, n]) => (
            <button key={k} aria-current={section === k ? 'page' : undefined} className={`btn${section === k ? '' : ' alt'}`} onClick={() => setParams(k === 'communaute' ? {} : { s: k })}>
              {label}{n ? ` (${n})` : ''}
            </button>
          ))}
        </nav>
        {section === 'communaute' ? <CommunityAdmin onPending={setPostsPending} /> : <>
        {pending > 0 && <div className="card warn" role="status"><b>🔔 {pending} document{pending > 1 ? 's' : ''} détecté{pending > 1 ? 's' : ''} à valider</b> : rien n’est public tant que tu ne l’as pas publié.</div>}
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
        </>}
      </>
    )
  }

  return (
    <main style={{ maxWidth: 900, margin: '0 auto', padding: '1rem' }}>
      <p><Link to="/">← Retour au site</Link></p>
      <h2>Administration</h2>
      {body}
    </main>
  )
}
