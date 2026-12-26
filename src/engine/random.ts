/** Every generator takes its source of randomness, so tests can repeat a run exactly. */
export type Rnd = () => number

export const pickInt = (low: number, high: number, rnd: Rnd = Math.random) => low + Math.floor(rnd() * (high - low + 1))

export function shuffle<T>(items: T[], rnd: Rnd = Math.random) {
  for (let i = items.length - 1; i > 0; i--) {
    const j = pickInt(0, i, rnd)
    ;[items[i], items[j]] = [items[j], items[i]]
  }
  return items
}

export type Order = 'random' | 'nearly' | 'reversed' | 'repeats'

export function numbers(n: number, order: Order, rnd: Rnd = Math.random) {
  if (order === 'repeats') {
    const few = [15, 35, 60, 90]
    return Array.from({ length: n }, () => few[pickInt(0, 3, rnd)])
  }
  const a = Array.from({ length: n }, () => pickInt(5, 99, rnd))
  if (order === 'reversed') a.sort((x, y) => y - x)
  if (order === 'nearly') {
    a.sort((x, y) => x - y)
    for (let k = 0; k < Math.max(1, n / 8); k++) {
      const i = pickInt(0, n - 2, rnd)
      ;[a[i], a[i + 1]] = [a[i + 1], a[i]]
    }
  }
  return a
}

export interface GraphInput {
  /** Positions run from 0 to 1 in both directions. */
  nodes: { id: string; x: number; y: number }[]
  edges: [string, string, number][]
  start: string
}

/** A connected graph whose edges never cross. */
export function graph(n: number, rnd: Rnd = Math.random): GraphInput {
  const cols = Math.ceil(Math.sqrt(n * 1.5))
  const rows = Math.ceil(n / cols)
  const nodes = Array.from({ length: n }, (_, i) => {
    const row = Math.floor(i / cols)
    const inRow = row === rows - 1 ? n - row * cols : cols
    return {
      id: String.fromCharCode(65 + i),
      x: ((i % cols) + 0.5 + (rnd() - 0.5) * 0.36) / inRow,
      y: (row + 0.5 + (rnd() - 0.5) * 0.4) / rows,
    }
  })
  const pairs: [number, number, number][] = []
  for (let i = 0; i < n; i++) for (let j = i + 1; j < n; j++) pairs.push([i, j, Math.hypot(nodes[i].x - nodes[j].x, nodes[i].y - nodes[j].y)])
  pairs.sort((a, b) => a[2] - b[2])
  const group = nodes.map((_, i) => i)
  const find = (i: number): number => (group[i] === i ? i : find(group[i]))
  const kept: [number, number][] = []
  const joins = pairs.filter(([i, j]) => find(i) !== find(j) && ((group[find(i)] = find(j)), true))
  for (const [i, j] of joins) kept.push([i, j])
  for (const [i, j] of pairs) {
    if (kept.length >= n * 1.7) break
    if (kept.some(([a, b]) => (a === i && b === j) || crosses(nodes[a], nodes[b], nodes[i], nodes[j]))) continue
    if (nodes.some((p, k) => k !== i && k !== j && nearLine(p, nodes[i], nodes[j]))) continue
    kept.push([i, j])
  }
  return { nodes, edges: kept.map(([i, j]) => [nodes[i].id, nodes[j].id, pickInt(1, 15, rnd)]), start: 'A' }
}

type P = { x: number; y: number }
const turn = (a: P, b: P, c: P) => (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x)
const crosses = (a: P, b: P, c: P, d: P) =>
  a !== c && a !== d && b !== c && b !== d && turn(a, b, c) * turn(a, b, d) < 0 && turn(c, d, a) * turn(c, d, b) < 0
const nearLine = (p: P, a: P, b: P) => {
  const len = Math.hypot(b.x - a.x, b.y - a.y)
  const t = ((p.x - a.x) * (b.x - a.x) + (p.y - a.y) * (b.y - a.y)) / (len * len)
  return t > 0 && t < 1 && Math.abs(turn(a, b, p)) / len < 0.09
}

/** Points with no repeated coordinate on any axis, spread over 5 to 95. */
export function points(n: number, dims: number, rnd: Rnd = Math.random) {
  const axes = Array.from({ length: dims }, () =>
    shuffle(Array.from({ length: n }, (_, i) => Math.round(5 + ((i + 0.5) * 90) / n)), rnd))
  return Array.from({ length: n }, (_, i) => axes.map(a => a[i]))
}

/** A number from 0 to 1 that looks random, but is always the same for the same key. */
export function chance(key: number) {
  let t = Math.imul(key + 41, 0x9e3779b1)
  t = Math.imul(t ^ (t >>> 15), 0x85ebca6b)
  t = Math.imul(t ^ (t >>> 13), 0xc2b2ae35)
  return ((t ^ (t >>> 16)) >>> 0) / 2 ** 32
}
