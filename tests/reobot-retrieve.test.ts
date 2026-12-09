// Run: node --experimental-strip-types --test tests/reobot-retrieve.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildGuideIndex, findFilieres, searchGuide, words } from '../src/features/reobot/retrieve.ts'
import { parseUniversity } from '../src/features/filieres/parse.ts'
import { RAW_FILIERES } from '../src/content/filieres.ts'
import guide from '../src/content/guide.json' with { type: 'json' }

const UNIS = RAW_FILIERES.map(parseUniversity)
const INDEX = buildGuideIndex(guide)

test('words drops stop words, Arabic article, punctuation and keeps prefixed variants', () => {
  assert.deepEqual(words('Quelles sont les épreuves ?'), ['quelles', 'sont', 'epreuves'])
  assert.ok(words('هل نجم نترشّح لأكثر من اختصاص؟').includes('اكثر'))
  assert.ok(words('شنوّة الوثائق المطلوبة؟').includes('وثايق'))
})

test('filières: French, arabizi and Arabic questions find the 2026 épreuves', () => {
  for (const q of ['Quelles épreuves pour informatique ?', 'chnoua el mawad mta3 el physique', 'الإجازة في الفيزياء', 'licence anglais']) {
    const h = findFilieres(q, UNIS)
    assert.ok(h, q)
    assert.match(h.t, /session 2026/)
    assert.match(h.t, /Épreuves :/)
    assert.deepEqual(h.l, ['filieres', 'univ'])
  }
})

test('filières: no answer for unrelated or long non-filière questions', () => {
  assert.equal(findFilieres('bonjour ça va', UNIS), null)
  assert.equal(findFilieres('fais-moi un planning de révision pour les maths cette semaine', UNIS), null)
})

test('guide: FAQ and chapters answer French, arabizi and Darija questions', () => {
  const cases: [string, RegExp][] = [
    ['Est-ce que je peux faire la Réo en première année ?', /أول عام/],
    ['chnoua el wathayek el matlouba', /الوثائق المطلوبة/],
    ['nnajem nsajel f akther men ikhtisas?', /لأكثر من اختصاص/],
    ['est ce que je garantis une place avec une bonne note', /بلاصة/],
    ['Comment se préparer au concours ?', /تتحضّر/],
  ]
  for (const [q, re] of cases) {
    const h = searchGuide(q, INDEX)
    assert.ok(h, q)
    assert.match(h.t, re, q)
  }
})

test('guide: nothing for small talk or off-topic text', () => {
  assert.equal(searchGuide('bonjour ça va', INDEX), null)
  assert.equal(searchGuide('recette de couscous', INDEX), null)
})
