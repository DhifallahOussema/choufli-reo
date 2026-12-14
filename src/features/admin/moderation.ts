/** Pure rules for moderating community posts in /admin (no Supabase import, so they can be tested with node --test). */

export type PostKind = 'question' | 'experience' | 'review'
export type PostStatus = 'pending' | 'approved' | 'rejected'
export type AdminPost = {
  id: string; kind: PostKind; body: string; display_name: string | null; rating: number | null
  status: PostStatus; answer: string | null; created_at: string; moderated_at: string | null
}

export const KIND_LABEL: Record<PostKind, string> = { question: 'Questions', experience: 'Expériences', review: 'Avis sur le site' }
export const ANSWER_MAX = 1000

/** The row update for a status change. Moderating stamps moderated_at; going back to pending clears it. */
export function statusPatch(status: PostStatus, now: Date = new Date()) {
  return { status, moderated_at: status === 'pending' ? null : now.toISOString() }
}

/**
 * The row update for saving an answer. A blank answer removes it. Answering a pending question also approves it,
 * since an answered question is meant to be public. Returns an error message instead when the answer is too long.
 */
export function answerPatch(post: Pick<AdminPost, 'status'>, text: string, now: Date = new Date()): { patch: { answer: string | null; status?: PostStatus; moderated_at?: string | null } } | { error: string } {
  const answer = text.trim()
  if (answer.length > ANSWER_MAX) return { error: `Réponse trop longue (${ANSWER_MAX} caractères max).` }
  if (!answer) return { patch: { answer: null } }
  return { patch: post.status === 'pending' ? { answer, ...statusPatch('approved', now) } : { answer } }
}

/** Count of posts per kind and status, e.g. counts.question.pending. */
export function countPosts(posts: Pick<AdminPost, 'kind' | 'status'>[]) {
  const zero = () => ({ pending: 0, approved: 0, rejected: 0 })
  const c: Record<PostKind, Record<PostStatus, number>> = { question: zero(), experience: zero(), review: zero() }
  for (const p of posts) c[p.kind][p.status]++
  return c
}

/** Pending first (oldest first, so nothing waits forever), then the rest newest first. */
export function moderationOrder(a: Pick<AdminPost, 'status' | 'created_at'>, b: Pick<AdminPost, 'status' | 'created_at'>) {
  if ((a.status === 'pending') !== (b.status === 'pending')) return a.status === 'pending' ? -1 : 1
  return a.status === 'pending' ? a.created_at.localeCompare(b.created_at) : b.created_at.localeCompare(a.created_at)
}
