import { useCallback, useEffect, useState } from 'react'
import { useToast } from '../../app/Toast'
import { formatDate } from '../announcements/announcements'
import { ANSWER_MAX, KIND_LABEL, answerPatch, countPosts, moderationOrder, statusPatch, type AdminPost, type PostKind, type PostStatus } from './moderation'
import { deletePost, loadPosts, updatePost } from './posts'

const KINDS: PostKind[] = ['question', 'experience', 'review']
const STATUSES: [PostStatus | 'all', string][] = [['pending', 'À valider'], ['approved', 'Publiés'], ['rejected', 'Rejetés'], ['all', 'Tout']]
const STATUS_TAG: Record<PostStatus, string> = { pending: '⏳ En attente', approved: '✅ Publié', rejected: '🚫 Rejeté' }

function PostCard({ p, onChange, onDelete }: { p: AdminPost; onChange: (p: AdminPost) => void; onDelete: (id: string) => void }) {
  const toast = useToast()
  const [draft, setDraft] = useState(p.answer ?? '')
  const [busy, setBusy] = useState(false)
  const run = async (fn: () => Promise<boolean>, ok: () => void) => {
    setBusy(true)
    const done = await fn()
    setBusy(false)
    if (done) ok(); else toast('Action impossible. Réessaie.')
  }
  const setStatus = (s: PostStatus) => { const patch = statusPatch(s); run(() => updatePost(p.id, patch), () => onChange({ ...p, ...patch })) }
  const saveAnswer = () => {
    const r = answerPatch(p, draft)
    if ('error' in r) { toast(r.error); return }
    run(() => updatePost(p.id, r.patch), () => { onChange({ ...p, ...r.patch }); toast(r.patch.answer ? 'Réponse enregistrée.' : 'Réponse retirée.') })
  }
  const remove = () => { if (confirm('Supprimer définitivement ce message ?')) run(() => deletePost(p.id), () => onDelete(p.id)) }

  return (
    <div className="card" style={{ opacity: busy ? 0.6 : 1 }}>
      <p style={{ margin: 0, whiteSpace: 'pre-wrap' }} dir="auto">{p.kind === 'experience' ? `« ${p.body} »` : <b>{p.body}</b>}</p>
      <p className="cap">
        {p.display_name || 'Anonyme'} · {formatDate(p.created_at)}{p.rating ? ` · ${'★'.repeat(p.rating)}${'☆'.repeat(5 - p.rating)}` : ''} · {STATUS_TAG[p.status]}
      </p>
      {p.kind === 'question' && (
        <div style={{ margin: '.5rem 0' }}>
          <label className="cap" htmlFor={`ans-${p.id}`}>Réponse publique</label>
          <textarea id={`ans-${p.id}`} rows={3} maxLength={ANSWER_MAX} value={draft} onChange={(e) => setDraft(e.target.value)} dir="auto"
            style={{ width: '100%', boxSizing: 'border-box', font: 'inherit', padding: '.5rem', borderRadius: 8, border: '1px solid var(--bd)', background: 'transparent', color: 'inherit' }} />
          <button className="btn sm" disabled={busy || draft.trim() === (p.answer ?? '')} onClick={saveAnswer}>
            {p.status === 'pending' && draft.trim() ? '💬 Répondre et publier' : '💬 Enregistrer la réponse'}
          </button>
        </div>
      )}
      <div style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap' }}>
        {p.status !== 'approved' && <button className="btn sm" disabled={busy} onClick={() => setStatus('approved')}>✅ {p.kind === 'review' ? 'Valider' : 'Publier'}</button>}
        {p.status !== 'rejected' && <button className="btn sm alt" disabled={busy} onClick={() => setStatus('rejected')}>{p.status === 'approved' ? 'Retirer' : 'Rejeter'}</button>}
        {p.status !== 'pending' && <button className="btn sm alt" disabled={busy} onClick={() => setStatus('pending')}>Remettre à valider</button>}
        <button className="btn sm alt" disabled={busy} onClick={remove}>🗑️ Supprimer</button>
      </div>
    </div>
  )
}

/** Communauté moderation: questions, experiences and site reviews. Every action is checked by RLS (is_admin()). */
export default function CommunityAdmin({ onPending }: { onPending?: (n: number) => void }) {
  const [posts, setPostsState] = useState<AdminPost[] | null>(null)
  const setPosts = useCallback((next: AdminPost[]) => { setPostsState(next); onPending?.(next.filter((p) => p.status === 'pending').length) }, [onPending])
  const [failed, setFailed] = useState(false)
  const [kind, setKind] = useState<PostKind>('question')
  const [status, setStatus] = useState<PostStatus | 'all'>('pending')

  const refresh = useCallback(async () => { const r = await loadPosts(); setPosts(r.posts); setFailed(r.error) }, [setPosts])
  useEffect(() => { loadPosts().then((r) => { setPosts(r.posts); setFailed(r.error) }) }, [setPosts])

  if (!posts) return <p>Chargement…</p>
  if (failed) return <div className="card warn" role="alert">Impossible de charger les messages. <button className="btn sm alt" onClick={refresh}>Réessayer</button></div>
  const counts = countPosts(posts)
  const shown = posts.filter((p) => p.kind === kind && (status === 'all' || p.status === status)).sort(moderationOrder)

  return (
    <>
      <div role="tablist" aria-label="Type de message" style={{ display: 'flex', gap: '.5rem', flexWrap: 'wrap', margin: '0 0 .6rem' }}>
        {KINDS.map((k) => (
          <button key={k} role="tab" aria-selected={kind === k} className={`btn sm${kind === k ? '' : ' alt'}`} onClick={() => setKind(k)}>
            {KIND_LABEL[k]}{counts[k].pending ? ` · ${counts[k].pending} à valider` : ''}
          </button>
        ))}
      </div>
      <div role="tablist" aria-label="Statut" style={{ display: 'flex', gap: '.4rem', flexWrap: 'wrap', margin: '0 0 1rem' }}>
        {STATUSES.map(([s, label]) => (
          <button key={s} role="tab" aria-selected={status === s} className={`btn sm${status === s ? '' : ' alt'}`} onClick={() => setStatus(s)}>
            {label} ({s === 'all' ? posts.filter((p) => p.kind === kind).length : counts[kind][s]})
          </button>
        ))}
        <button className="btn sm alt" onClick={refresh} aria-label="Actualiser">↻</button>
      </div>
      {kind === 'review' && <p className="cap">Les avis sur le site ne sont jamais affichés publiquement : ils sont visibles ici uniquement.</p>}
      {shown.length === 0 && <p>Rien ici pour le moment.</p>}
      {shown.map((p) => (
        <PostCard key={p.id} p={p}
          onChange={(np) => setPosts(posts.map((x) => (x.id === np.id ? np : x)))}
          onDelete={(id) => setPosts(posts.filter((x) => x.id !== id))} />
      ))}
    </>
  )
}
