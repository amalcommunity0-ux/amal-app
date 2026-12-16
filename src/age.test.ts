import { test } from 'node:test'
import assert from 'node:assert/strict'
import { ageInYears } from './age.ts'

test('age counts whole years, birthday inclusive', () => {
  assert.equal(ageInYears('2019-05-10', new Date(2026, 4, 9)), 6) // day before birthday
  assert.equal(ageInYears('2019-05-10', new Date(2026, 4, 10)), 7) // on birthday
  assert.equal(ageInYears('2019-12-31', new Date(2026, 0, 1)), 6)
  assert.equal(ageInYears('2026-01-01', new Date(2026, 5, 1)), 0)
})
