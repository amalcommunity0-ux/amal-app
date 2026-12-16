import { test } from 'node:test'
import assert from 'node:assert/strict'
import { makeMaze } from './maze.ts'

test('every maze cell can be reached from the start, and walls agree on both sides', () => {
  for (const n of [4, 6, 8]) {
    const cells = makeMaze(n)
    const seen = new Set([0])
    const todo = [0]
    while (todo.length) {
      const c = todo.pop()!
      const moves: [keyof (typeof cells)[0], number][] = [['t', c - n], ['b', c + n], ['l', c - 1], ['r', c + 1]]
      for (const [w, to] of moves) if (!cells[c][w] && !seen.has(to)) { seen.add(to); todo.push(to) }
    }
    assert.equal(seen.size, n * n)
    for (let c = 0; c < n * n; c++) {
      if (c % n < n - 1) assert.equal(cells[c].r, cells[c + 1].l)
      if (c + n < n * n) assert.equal(cells[c].b, cells[c + n].t)
    }
  }
})
