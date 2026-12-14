// Run: node --experimental-strip-types --test tests/admin-moderation.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ANSWER_MAX, answerPatch, countPosts, moderationOrder, statusPatch } from '../src/features/admin/moderation.ts'

const now = new Date('2026-12-14T12:00:00Z')

test('status change stamps or clears moderated_at', () => {
  assert.deepEqual(statusPatch('approved', now), { status: 'approved', moderated_at: now.toISOString() })
  assert.deepEqual(statusPatch('rejected', now), { status: 'rejected', moderated_at: now.toISOString() })
  assert.deepEqual(statusPatch('pending', now), { status: 'pending', moderated_at: null })
})

test('answering a pending question approves it', () => {
  assert.deepEqual(answerPatch({ status: 'pending' }, '  Oui, c’est possible. ', now), { patch: { answer: 'Oui, c’est possible.', status: 'approved', moderated_at: now.toISOString() } })
})

test('answering a moderated post keeps its status; blank removes the answer', () => {
  assert.deepEqual(answerPatch({ status: 'rejected' }, 'ok', now), { patch: { answer: 'ok' } })
  assert.deepEqual(answerPatch({ status: 'approved' }, '   ', now), { patch: { answer: null } })
})

test('too long answers are refused', () => {
  assert.ok('error' in answerPatch({ status: 'pending' }, 'x'.repeat(ANSWER_MAX + 1), now))
})

test('counts per kind and status', () => {
  const c = countPosts([{ kind: 'question', status: 'pending' }, { kind: 'question', status: 'pending' }, { kind: 'review', status: 'approved' }])
  assert.equal(c.question.pending, 2)
  assert.equal(c.review.approved, 1)
  assert.equal(c.experience.pending, 0)
})

test('pending first, oldest first; others newest first', () => {
  const p = (status: 'pending' | 'approved', created_at: string) => ({ status, created_at })
  const sorted = [p('approved', '2026-12-01'), p('pending', '2026-12-10'), p('approved', '2026-12-05'), p('pending', '2026-12-02')].sort(moderationOrder)
  assert.deepEqual(sorted.map((x) => x.status + x.created_at), ['pending2026-12-02', 'pending2026-12-10', 'approved2026-12-05', 'approved2026-12-01'])
})
