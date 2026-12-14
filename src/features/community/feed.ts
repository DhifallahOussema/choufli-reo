/** Community feed = cached public posts + the signed-in user's own posts (pending ones show a badge). Pure, tested. */
export type Post = { id: string; kind: string; body: string; display_name: string | null; answer: string | null; status: string; author_id: string; created_at?: string }

export function mergeFeed(pub: Post[], own: Post[]): Post[] {
  const seen = new Set<string>()
  const out: Post[] = []
  // Own posts first: they carry the freshest status (the cached copy can be up to a few minutes old).
  for (const p of [...own, ...pub]) {
    if (seen.has(p.id) || (p.kind !== 'question' && p.kind !== 'experience') || p.status === 'rejected') continue
    seen.add(p.id)
    out.push(p)
  }
  return out.sort((a, b) => (b.created_at ?? '').localeCompare(a.created_at ?? ''))
}

/** User-facing message for a refused post (messages come from the community_rate_limit trigger). */
export function postError(msg: string): string {
  if (/waiting for review/i.test(msg)) return 'Tu as déjà plusieurs messages en attente de vérification. Attends leur validation.'
  if (/daily cap/i.test(msg)) return 'Limite du jour atteinte. Réessaie demain.'
  if (/site busy/i.test(msg)) return 'Beaucoup de messages en ce moment. Réessaie un peu plus tard.'
  if (/captcha/i.test(msg)) return 'Vérification anti-robot échouée. Recharge la page et réessaie.'
  if (/rate|wait|limit/i.test(msg)) return 'Doucement, mrigel : réessaie dans quelques secondes.'
  return 'Envoi impossible pour le moment. Réessaie.'
}
