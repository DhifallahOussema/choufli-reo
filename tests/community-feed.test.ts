// Run: node --experimental-strip-types --test tests/community-feed.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { mergeFeed, postError, type Post } from '../src/features/community/feed.ts'

const p = (id: string, status: string, created_at: string, kind = 'question'): Post =>
  ({ id, kind, body: id, display_name: null, answer: null, status, author_id: 'u', created_at })

test('own pending posts are merged into the cached public feed, newest first, without duplicates', () => {
  const pub = [p('a', 'approved', '2026-12-10'), p('b', 'approved', '2026-12-08')]
  const own = [p('c', 'pending', '2026-12-12'), p('a', 'approved', '2026-12-10')]
  assert.deepEqual(mergeFeed(pub, own).map((x) => x.id), ['c', 'a', 'b'])
})

test('reviews and rejected posts never show in the feed', () => {
  const own = [p('r', 'pending', '2026-12-12', 'review'), p('x', 'rejected', '2026-12-11')]
  assert.deepEqual(mergeFeed([], own), [])
})

test('the live status of an own post wins over the cached copy', () => {
  const pub = [p('a', 'approved', '2026-12-10')]
  const own = [{ ...p('a', 'approved', '2026-12-10'), answer: 'new answer' }]
  assert.equal(mergeFeed(pub, own)[0].answer, 'new answer')
})

test('database refusals map to the right message', () => {
  assert.match(postError('rate limit: wait a few seconds'), /Doucement/)
  assert.match(postError('rate limit: daily cap reached'), /Limite du jour/)
  assert.match(postError('rate limit: too many posts waiting for review'), /en attente/)
  assert.match(postError('rate limit: site busy'), /Beaucoup de messages/)
  assert.match(postError('captcha required'), /anti-robot/)
  assert.match(postError('boom'), /Envoi impossible/)
})
