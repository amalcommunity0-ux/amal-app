// Perfect maze (one path between any two cells) by depth-first search with backtracking.
export type Cell = { t: boolean; r: boolean; b: boolean; l: boolean }
export function makeMaze(n: number, rnd = Math.random): Cell[] {
  const cells: Cell[] = Array.from({ length: n * n }, () => ({ t: true, r: true, b: true, l: true }))
  const seen = new Set([0])
  const stack = [0]
  while (stack.length) {
    const c = stack[stack.length - 1]
    const x = c % n
    const y = Math.floor(c / n)
    const next = ([[0, -1, 't', 'b'], [1, 0, 'r', 'l'], [0, 1, 'b', 't'], [-1, 0, 'l', 'r']] as const)
      .map(([dx, dy, a, b]) => ({ to: (y + dy) * n + x + dx, ok: x + dx >= 0 && x + dx < n && y + dy >= 0 && y + dy < n, a, b }))
      .filter((m) => m.ok && !seen.has(m.to))
    if (!next.length) { stack.pop(); continue }
    const m = next[Math.floor(rnd() * next.length)]
    cells[c][m.a] = false
    cells[m.to][m.b] = false
    seen.add(m.to)
    stack.push(m.to)
  }
  return cells
}

