import { supabase } from '../../lib/supabase'
import { getPublicData } from '../../lib/publicData'
import { mergeFeed, postError, type Post } from './feed'
import { mountTurnstile, passTurnstile } from './turnstile'

/**
 * Community forms (questions, experiences, site reviews), wired to Supabase.
 * Posting needs a Google account; every post waits for moderation (status = pending) before it is public.
 * Keeps the original anti-spam: honeypot field, 3 s after page load, 8 s between posts (also enforced in the database),
 * plus Cloudflare Turnstile when configured and the database caps (see migration 20261214000000_anti_abuse.sql).
 */
const $ = <T extends Element = HTMLElement>(s: string) => document.querySelector<T>(s)
const esc = (s: string) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]!))
const T0 = Date.now()
let lastSub = 0

export function initCommunity(opts: { getUserId: () => string | null; openGate: () => void; toast: (m: string) => void }) {
  const guard = (f: HTMLFormElement) => {
    if ((f.elements.namedItem('website') as HTMLInputElement | null)?.value) return false
    if (Date.now() - T0 < 3000 || Date.now() - lastSub < 8000) { opts.toast('Doucement, mrigel : réessaie dans quelques secondes.'); return false }
    lastSub = Date.now()
    return true
  }

  async function render() {
    if (!supabase) return
    const COLS = 'id,kind,body,display_name,answer,status,author_id,created_at'
    const mine = opts.getUserId()
    // Public posts come from the CDN-cached copy; only the signed-in user's own posts are read live.
    const cached = await getPublicData()
    const [pub, own] = await Promise.all([
      cached ? cached.community_posts as Post[]
        : supabase.from('community_posts').select(COLS).eq('status', 'approved').in('kind', ['question', 'experience']).order('created_at', { ascending: false }).limit(100).then((r) => (r.data ?? []) as Post[]),
      mine ? supabase.from('community_posts').select(COLS).eq('author_id', mine).in('kind', ['question', 'experience']).order('created_at', { ascending: false }).limit(20).then((r) => (r.data ?? []) as Post[]) : [],
    ])
    const posts = mergeFeed(pub, own)
    const tag = (p: Post) => (p.status === 'pending' && p.author_id === mine ? ' · En attente de validation' : '')
    const qs = posts.filter((p) => p.kind === 'question')
    const es = posts.filter((p) => p.kind === 'experience')
    $('#qs')!.innerHTML = qs.length
      ? qs.map((p) => `<div class="card"><p><b>${esc(p.body)}</b></p><p class="cap">${p.display_name ? esc(p.display_name) + ' · ' : ''}${p.answer ? esc(p.answer) : 'Pas encore de réponse'}${tag(p)}</p></div>`).join('')
      : '<div class="card"><p>Ma fama hata question hna. Sois le premier ou la première à poser la tienne.</p></div>'
    $('#es')!.innerHTML = es.map((p) => `<div class="card"><p>« ${esc(p.body)} »</p><p class="cap">${esc(p.display_name || 'Anonyme')}${tag(p)}</p></div>`).join('')
  }

  async function submit(f: HTMLFormElement, kind: 'question' | 'experience' | 'review', body: string, name: string, rating: number | null, thanks: string) {
    if (!guard(f)) return
    const uid = opts.getUserId()
    if (!uid) { opts.toast('Connecte-toi avec Google pour publier.'); opts.openGate(); return }
    if (!supabase) { opts.toast('Service indisponible pour le moment. Réessaie plus tard.'); return }
    const ts = await passTurnstile(f)
    if (ts === 'wait') { lastSub = 0; opts.toast('Vérification anti-robot en cours, réessaie dans un instant.'); return }
    if (ts === 'fail') { lastSub = 0; opts.toast('Vérification anti-robot échouée. Recharge la page et réessaie.'); return }
    const { error } = await supabase.from('community_posts').insert({ kind, body: body.trim(), display_name: name.trim() || null, rating, author_id: uid })
    if (error) { opts.toast(postError(error.message)); return }
    f.reset(); opts.toast(thanks); render()
  }

  const val = (id: string) => ($<HTMLInputElement>('#' + id)?.value ?? '')
  const fQ = $<HTMLFormElement>('#fQ')!, fE = $<HTMLFormElement>('#fE')!, fA = $<HTMLFormElement>('#fA')!
  fQ.onsubmit = (e) => { e.preventDefault(); submit(fQ, 'question', val('q'), val('qn'), null, 'Merci ! Ta question sera publiée après vérification.') }
  fE.onsubmit = (e) => { e.preventDefault(); submit(fE, 'experience', val('em'), val('ep'), null, 'Merci ! Ta tajriba sera publiée après vérification.') }
  fA.onsubmit = (e) => { e.preventDefault(); submit(fA, 'review', val('am'), val('ap'), +val('an') || null, 'Merci ! Ton avis a bien été envoyé.') }
  // Star rating mirrors the chosen radio into the hidden field (from cm-js).
  document.querySelectorAll<HTMLInputElement>('#communaute .st5 input').forEach((r) => r.addEventListener('change', () => { $<HTMLInputElement>('#an')!.value = r.value }))
  fA.addEventListener('reset', () => setTimeout(() => { $<HTMLInputElement>('#an')!.value = '' }))
  mountTurnstile([fQ, fE, fA])
  render()
  return render
}

