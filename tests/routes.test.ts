// Run: node --experimental-strip-types --test tests/routes.test.ts
import { test } from 'node:test'
import assert from 'node:assert/strict'
import { pageIdForPath } from '../src/lib/routes.ts'

test('REOBOT page context comes from the router path, not the old #hash', () => {
  assert.equal(pageIdForPath('/'), 'accueil')
  assert.equal(pageIdForPath('/reo/guide'), 'reo')
  assert.equal(pageIdForPath('/reo/proc'), 'reo')
  assert.equal(pageIdForPath('/filieres'), 'filieres')
  assert.equal(pageIdForPath('/universites'), 'univ')
  assert.equal(pageIdForPath('/reviser/timer'), 'reviser')
  assert.equal(pageIdForPath('/communaute'), 'communaute')
  assert.equal(pageIdForPath('/admin'), 'accueil')
})
