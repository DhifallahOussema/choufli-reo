// Run: node --experimental-strip-types --test tests/reobot-retrieve.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildGuideIndex, findFilieres, nameHas, searchGuide, words } from '../src/features/reobot/retrieve.ts'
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

test('filières: medicine, pharmacy and dentistry are found, and dentistry is not mistaken for medicine', () => {
  const med = findFilieres('Quelles épreuves pour médecine ?', UNIS)
  assert.ok(med)
  assert.match(med.t, /الطب/)
  assert.doesNotMatch(med.t, /الأسنان/)
  assert.match(med.t, /كلية الطب بصفاقس/) // faculty, not the university that holds the notice
  assert.match(findFilieres('épreuves pharmacie', UNIS)!.t, /الصيدلة/)
  const dent = findFilieres('médecine dentaire', UNIS)!
  assert.match(dent.t, /طب الأسنان/)
})

test('filières: whole-word stems do not leak ("طب" must not match الطبيعي / الطبي)', () => {
  assert.equal(nameHas('العلاج الطبيعي', '=طب'), false)
  assert.equal(nameHas('التصوير الطبي', '=طب'), false)
  assert.equal(nameHas('الطب', '=طب'), true)
  assert.equal(nameHas('طب الاسنان', '=طب!اسنان'), false)
})

test('filières: stems with the article on the second word still match (architecture, génie civil)', () => {
  assert.match(findFilieres('architecture', UNIS)!.t, /الهندسة المعمارية/)
  assert.match(findFilieres('quelles épreuves pour génie civil', UNIS)!.t, /الهندسة المدنية/)
})

test('filières: a named university or city narrows the answer, including faculties filed elsewhere', () => {
  const sfax = findFilieres('Quelles épreuves pour informatique à Sfax ?', UNIS)!
  assert.match(sfax.t, /Université de Sfax/)
  assert.match(sfax.t, /صفاقس/)
  assert.doesNotMatch(sfax.t, /القصرين/)
  assert.match(findFilieres('médecine à Sfax', UNIS)!.t, /كلية الطب بصفاقس/)
})

test('filières: honest when the specialty is not at the named place, and still shows where it is', () => {
  const h = findFilieres('épreuves médecine à Gafsa', UNIS)!
  assert.match(h.t, /Je n’ai pas trouvé/)
  assert.match(h.t, /Gafsa/)
  assert.match(h.t, /كلية الطب/)
})

test('filières: specialties that list épreuves come before ones that do not', () => {
  const h = findFilieres('filière informatique', UNIS)!
  assert.doesNotMatch(h.t.split('\n\n')[1], /non précisées/)
})
