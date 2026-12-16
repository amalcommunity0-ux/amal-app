import { test } from 'node:test'
import assert from 'node:assert/strict'
import { buildPlan, rewards, scoreAssessment } from './plan.ts'
import type { Content, Progress } from './lib.ts'

const item = (id: string, skills: string[], extra: Partial<Content> = {}): Content => ({
  id, kind: 'game', category: 'social', skills, emoji: '⭐', title_ar: id, title_en: id, objective_ar: '', objective_en: '',
  body_ar: '', body_en: '', min_age: 3, max_age: 12, difficulty: 1, duration_min: 5, accessibility: [], media_path: null,
  status: 'published', created_by: null, needs: [], ...extra,
})

test('questionnaire gives practice areas and strengths, ignoring "not sure"', () => {
  const p = scoreAssessment({ c1: 'not_yet', c2: 'sometimes', g1: 'usually', g2: 'usually', s1: 'unsure' })
  assert.deepEqual(p.practice, ['communication'])
  assert.deepEqual(p.strengths, ['gross_motor'])
})

test('plan puts practice areas first, explains why, respects age and avoids repeats within a day', () => {
  const content = [
    item('talk', ['communication']),
    item('run', ['gross_motor']),
    item('count', ['academics']),
    item('teen-only', ['communication'], { min_age: 13, max_age: 18 }),
    item('draw', ['drawing']),
    item('sheet', ['communication'], { kind: 'worksheet' }),
  ]
  const plan = buildPlan({
    content, age: 6, level: 1, profile: { practice: ['communication'], strengths: [] }, interests: ['drawing'], progress: [], seed: 'w1',
  })
  assert.equal(plan.length, 14)
  assert.equal(plan[0].content_id, 'talk')
  assert.equal(plan[0].reason, 'practice:communication')
  assert.equal(plan[1].reason, 'interest:drawing')
  assert.ok(plan.every((p) => p.content_id !== 'teen-only' && p.content_id !== 'sheet'))
  for (let d = 0; d < 7; d++) {
    const ids = plan.filter((p) => p.day === d).map((p) => p.content_id)
    assert.equal(new Set(ids).size, ids.length)
  }
  assert.ok(plan.every((p) => !p.approved), 'parents approve each item')
})

test('rewards count stars, streak and badges', () => {
  const day = (n: number) => new Date(2026, 0, 10 - n, 12).toISOString()
  const progress: Progress[] = [0, 1, 2].map((n) => ({ child_id: 'c', content_id: 'talk', stars: 3, seconds: 120, completed_at: day(n) }))
  const r = rewards(progress, [item('talk', [])], new Date(2026, 0, 10, 18))
  assert.equal(r.stars, 9)
  assert.equal(r.streak, 3)
  assert.equal(r.minutes, 6)
  assert.deepEqual(r.badges, ['first', 'streak3'])
})

test('plan prefers activities designed for the needs the parent chose', () => {
  const content = [item('a', ['x']), item('b', ['x']), item('calm', ['x'], { needs: ['autism'] }), item('d', ['x']), item('e', ['x'])]
  const plan = buildPlan({ content, age: 6, level: 1, profile: { practice: [], strengths: [] }, interests: [], progress: [], needs: ['autism'], seed: 'w1' })
  assert.equal(plan[0].content_id, 'calm')
  assert.equal(plan[0].reason, 'fits:autism')
})
