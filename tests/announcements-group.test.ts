// Run: node --experimental-strip-types --test tests/announcements-group.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { currentSessionYear, sessionYearOf, splitBySession } from '../src/features/announcements/group.ts'

const a = (title: string, url = 'https://x.tn/a', published_at: string | null = null, detected_at = '2026-12-03T15:00:00Z') => ({ title, url, published_at, detected_at })

test('session year switches in September', () => {
  assert.equal(currentSessionYear(new Date('2026-12-03')), 2027)
  assert.equal(currentSessionYear(new Date('2027-03-10')), 2027)
  assert.equal(currentSessionYear(new Date('2027-08-31')), 2027)
  assert.equal(currentSessionYear(new Date('2027-09-01')), 2028)
})

test('year comes from the title, then the URL, then the dates', () => {
  assert.equal(sessionYearOf(a('مناظرة إعادة التوجيه الجامعي (دورة 2026)')), 2026)
  assert.equal(sessionYearOf(a('Résultats', 'https://ucar.rnu.tn/reorientation-august-2026-session/')), 2026)
  assert.equal(sessionYearOf(a('Avis', 'https://x.tn/files/%D8%AF%D9%88%D8%B1%D8%A9%202027.pdf')), 2027)
  assert.equal(sessionYearOf(a('Inscriptions 2026-2027')), 2027)
  assert.equal(sessionYearOf(a('Avis', 'https://x.tn/a', '2025-03-01T00:00:00Z')), 2025)
  assert.equal(sessionYearOf(a('Avis', 'https://x.tn/userfiles/files/22%20.pdf')), 2026)
})

test('splits current session from earlier years', () => {
  const r = splitBySession([a('Réo 2027'), a('Réo 2026'), a('Réo 2025'), a('Réo dawra 2026')], new Date('2026-12-03'))
  assert.equal(r.sessionYear, 2027)
  assert.deepEqual(r.current.map((x) => x.title), ['Réo 2027'])
  assert.deepEqual(r.earlier.map(([y, xs]) => [y, xs.length]), [[2026, 2], [2025, 1]])
})
