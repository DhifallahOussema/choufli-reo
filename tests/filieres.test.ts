// Run: node --experimental-strip-types --test tests/filieres.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { countRows, filterUniversities, fold, parseSection, parseTests, parseUniversity } from '../src/features/filieres/parse.ts'
import { RAW_FILIERES } from '../src/content/filieres.ts'

test('parses subjects and coefficients', () => {
  assert.deepEqual(parseTests('علوم الحياة والأرض 2 · فرنسية 1 · إعلامية'), [
    { subject: 'علوم الحياة والأرض', coef: 2 }, { subject: 'فرنسية', coef: 1 }, { subject: 'إعلامية' },
  ])
})

test('section rows inherit institution and default tests, overrides and codes apply', () => {
  const s = parseSection(['T', 'رياضيات 2', `
@Inst A
X
Y | فلسفة 1
@Inst B
Z | | 12345`])
  assert.deepEqual(s.rows, [
    { name: 'X', inst: 'Inst A', code: undefined, tests: [{ subject: 'رياضيات', coef: 2 }] },
    { name: 'Y', inst: 'Inst A', code: undefined, tests: [{ subject: 'فلسفة', coef: 1 }] },
    { name: 'Z', inst: 'Inst B', code: '12345', tests: [{ subject: 'رياضيات', coef: 2 }] },
  ])
})

test('search folds Arabic letter variants and accents', () => {
  assert.equal(fold('الإجازة في الإنقليزية'), fold('الاجازه في الانقليزيه'))
  assert.equal(fold('Université'), 'universite')
})

const all = RAW_FILIERES.map(parseUniversity)

test('every row has a name and tests (or an ISET code); no third-party branding', () => {
  for (const u of all) for (const s of u.sections) for (const r of s.rows) {
    assert.ok(r.name, `${u.id}/${s.title}`)
    assert.ok(r.tests.length > 0 || r.code, `${u.id}/${s.title}/${r.name}`)
  }
  assert.doesNotMatch(JSON.stringify(RAW_FILIERES), /r[ée]ortini/i)
})

test('filters by words across fields and by university', () => {
  const r = filterUniversities(all, 'تمريض سوسة')
  assert.deepEqual(r.map((u) => u.id), ['sousse'])
  assert.equal(countRows(r), 2)
  assert.equal(countRows(filterUniversities(all, '17318')), 1)
  assert.deepEqual(filterUniversities(all, '', 'zitouna').map((u) => u.id), ['zitouna'])
  assert.equal(countRows(filterUniversities(all, '')), countRows(all))
})
