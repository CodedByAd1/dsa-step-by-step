// Runs every backtracking and branch and bound animation on many inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type GraphInput, randomGraph } from '../src/engine/graphs.ts'
import { pickInt, type Rnd, shuffle } from '../src/engine/random.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import { checkSteps, runs, seeded, some } from './check.ts'

const many = <T>(n: number, make: () => T) => Array.from({ length: n }, make)
const subsets = <T>(a: T[]) => many(1 << a.length, () => 0).map((_, m) => a.filter((_, i) => m & (1 << i)))
const sum = (a: number[]) => a.reduce((p, q) => p + q, 0)
const orders = <T>(left: T[]): T[][] => (left.length ? left.flatMap((a, i) => orders(left.filter((_, k) => k !== i)).map(rest => [a, ...rest])) : [[]])
/** The tree has to stay readable: no more leaves than fit next to each other. */
const slim = (last: Frame<any>, most: number) => assert.ok(last.state.plan.columns <= most, `${last.state.plan.columns} columns`)

test('N-Queens: no queen attacks another', () => runs('n-queens', 1, () => ({ n: 2 }), ({ n }, last) => {
  const q: number[] = last.state.rows[0].items.map((i: any) => i.text.charCodeAt(0) - 65)
  if (n === 2 || n === 3) return assert.match(last.note, /cannot/)
  assert.equal(q.length, n)
  q.forEach((c, r) => q.slice(0, r).forEach((d, i) => assert.ok(c !== d && Math.abs(c - d) !== r - i)))
}))

test('sum of subsets finds every one', () => runs('sum-of-subsets', 300, (max, rnd) => ({ list: many(pickInt(1, max, rnd), () => pickInt(1, 20, rnd)), goal: pickInt(1, 50, rnd) }), ({ list, goal }, last) => {
  assert.equal(last.counts.Found, subsets(list).filter(s => s.length && sum(s) === goal).length)
  slim(last, list.length > 5 ? 34 : 18)
}))

test('permutations are complete', () => runs('permutations', 30, (max, rnd) => ({ text: shuffle([...'ABCDEFGH'], rnd).slice(0, pickInt(1, max, rnd)).join('') }), ({ text }, last) => {
  const got = last.state.ways[0][1][0].cells.flat().map((c: any) => c.text).filter(Boolean)
  assert.deepEqual(got, orders([...text]).map(o => o.join('')))
}))

test('the rat finds a way if there is one', () => runs('rat-in-a-maze', 300, (max, rnd) => {
  const [n, m] = [pickInt(2, max, rnd), pickInt(2, max, rnd)]
  return many(n, () => 0).map((_, r) => many(m, () => 0).map((_, c) => (r + c && r + c < n + m - 2 && rnd() < 0.35 ? '#' : '.')).join(''))
}, (maze, last) => {
  const seen = new Set(['0,0'])
  for (const p of seen) {
    const [r, c] = p.split(',').map(Number)
    for (const [a, b] of [[r + 1, c], [r - 1, c], [r, c + 1], [r, c - 1]]) if (maze[a]?.[b] === '.') seen.add(`${a},${b}`)
  }
  const [n, m] = [maze.length, maze[0].length]
  assert.equal(/is at E/.test(last.note), seen.has(`${n - 1},${m - 1}`))
  const path = last.state.path
  path.slice(1).forEach(([r, c]: number[], i: number) => assert.ok(maze[r][c] === '.' && Math.abs(r - path[i][0]) + Math.abs(c - path[i][1]) === 1))
}))

test("the knight's tour is complete from every field", async () => {
  const { tour } = await import('../src/topics/knights-tour/algo.ts')
  for (const n of [5, 6, 7, 8]) for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) if (n % 2 === 0 || (r + c) % 2 === 0) assert.ok(tour({ n, from: [r, c] }), `${n}: ${r},${c}`)
  await runs('knights-tour', 1, () => ({ n: 6, from: [2, 3] as [number, number] }), ({ n }, last) => {
    const path = last.state.path
    assert.equal(new Set(path.map(String)).size, n * n)
    path.slice(1).forEach(([r, c]: number[], i: number) => assert.equal((r - path[i][0]) ** 2 + (c - path[i][1]) ** 2, 5))
  })
})

/** Mixes a finished sudoku and takes digits away. */
const sudoku = (max: number, rnd: Rnd) => {
  const n = [4, 6, 9].filter(k => k <= max)[pickInt(0, 2, rnd)] ?? 4
  const [h, w] = n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3]
  const lines = (size: number) => shuffle(many(n / size, () => 0).map((_, i) => i), rnd).flatMap(b => shuffle(many(size, () => 0).map((_, i) => b * size + i), rnd))
  const [rows, cols, digits] = [lines(h), lines(w), shuffle(many(n, () => 0).map((_, i) => i + 1), rnd)]
  return rows.map(r => cols.map(c => (rnd() < 0.5 ? digits[(w * (r % h) + Math.floor(r / h) + c) % n] : 0)))
}
test('sudoku is solved by the rules', () => runs('sudoku', 200, sudoku, (start, last, frames) => {
  const g: number[][] = last.state.cells.map((r: any[]) => r.map(c => Number(c.text ?? 0)))
  const n = g.length
  assert.ok(frames.length < 700, `${frames.length} steps`)
  if (/no solution/.test(last.note)) return
  const [h, w] = n === 4 ? [2, 2] : n === 6 ? [2, 3] : [3, 3]
  const full = (a: number[]) => assert.equal(new Set(a).size, n)
  start.forEach((r: number[], i: number) => r.forEach((v, k) => v && assert.equal(g[i][k], v)))
  assert.ok(g.flat().every(v => v >= 1 && v <= n))
  g.forEach((r, i) => {
    full(r)
    full(g.map(x => x[i]))
    full(g.flatMap((x, a) => x.filter((_, b) => Math.floor(a / h) * h + Math.floor(b / w) === i)))
  })
}))

test('0/1 knapsack by branch and bound finds the best value', () => runs('0-1-knapsack-branch-and-bound', 400, (max, rnd) => ({
  items: many(pickInt(1, max > 8 ? 6 : 5, rnd), () => [pickInt(1, max - 1, rnd), pickInt(1, 60, rnd)] as [number, number]), size: pickInt(1, max, rnd),
}), ({ items, size }, last) => {
  assert.equal(last.counts['Best so far'], Math.max(...subsets(items).filter(s => sum(s.map(i => i[0])) <= size).map(s => sum(s.map(i => i[1])))))
  slim(last, items.length > 5 ? 26 : 16)
}, true))

test('job sequencing by branch and bound earns the most', () => runs('job-sequencing-with-deadlines-branch-and-bound', 400, (max, rnd) => many(pickInt(1, max, rnd), () => [pickInt(1, 6, rnd), pickInt(1, 99, rnd)] as [number, number]), (jobs, last) => {
  const fits = (s: [number, number][]) => [...s].sort((a, b) => a[0] - b[0]).every((j, i) => j[0] > i)
  assert.equal(last.counts.Profit, Math.max(...subsets(jobs).filter(fits).map(s => sum(s.map(j => j[1])))))
  slim(last, jobs.length > 5 ? 34 : 18)
}, true))

test('the 15-puzzle is solved with the fewest moves', async () => {
  const { moves, wrong } = await import('../src/topics/15-puzzle/algo.ts')
  const topic: Topic<number[]> = (await import('../src/topics/15-puzzle/algo.ts')).default
  const goal = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0]
  const make = (max: number, rnd: Rnd): number[] => {
    for (;;) {
      let t = goal
      for (let k = pickInt(0, 14, rnd); k; k--) { const all = moves(t); t = all[pickInt(0, all.length - 1, rnd)].tiles }
      if (typeof topic.text!.read(topic.text!.show(t), max) !== 'string') return t
    }
  }
  // Every board that is at most 10 moves away, with its distance.
  const far = new Map([[goal.join(), 0]])
  for (const [t, d] of far) if (d < 10) for (const m of moves(t.split(',').map(Number))) if (!far.has(m.tiles.join())) far.set(m.tiles.join(), d + 1)
  await runs('15-puzzle', 150, make, (start, last) => {
    const way = [...last.note.matchAll(/: ([\d, ]+)\. No open/g)][0]?.[1].split(', ').map(Number) ?? []
    let t = start
    for (const tile of way) t = moves(t).find((m: any) => m.tile === tile)!.tiles
    assert.equal(wrong(t), 0)
    if (far.has(start.join())) assert.equal(way.length, far.get(start.join()))
    slim(last, 34)
  })
  assert.match(topic.text!.read(['1 2 3 4 / 5 6 7 8 / 9 10 11 12 / 13 15 14 0'], 16) as string, /never be solved/)
})

/** Runs a graph topic on random graphs, some of them with fewer edges. */
const graphs = async (slug: string, times: number, check: (g: GraphInput, last: Frame<any>, frames: Frame<any>[]) => void, pair = false) => {
  const topic: Topic<GraphInput> = (await import(`../src/topics/${slug}/algo.ts`)).default
  const rnd = seeded(slug.length)
  const { min, max, phoneMax } = topic.input
  for (let t = 0; t <= times; t++) {
    let g = t ? randomGraph(topic.graph!, pickInt(min, t % 2 ? max : phoneMax, rnd), false, rnd) : topic.start
    if (t % 3 === 1) g = { ...g, edges: g.edges.filter(() => rnd() < 0.8) }
    if (t % 7 === 2 && topic.graph!.shape !== 'complete') g = { ...g, edges: randomGraph({ shape: 'complete' }, g.nodes.length, false, rnd).edges.filter(() => rnd() < 0.7).map(([a, b]) => [a, b, 1]) }
    const before = JSON.stringify(g)
    const frames = topic.run(g)
    assert.equal(JSON.stringify(g), before)
    for (const f of frames) assert.ok(f.note.length <= 330, `${slug}: ${f.note}`)
    check(g, frames.at(-1)!, frames)
    checkSteps(topic, t ? some(frames) : frames, [...(g.nodes.length <= phoneMax ? [{ w: 328, h: 300 }, { w: 328, h: 270 }] : []), { w: 812, h: 255 }, { w: 560, h: 230 }, ...(pair && g.nodes.length < 5 ? [{ w: 606, h: 170 }, { w: 421, h: 145 }, { w: 328, h: 165 }] : [])])
  }
}
const joined = (g: GraphInput, a: string, b: string) => g.edges.find(e => (e[0] === a && e[1] === b) || (e[0] === b && e[1] === a))

test('Hamiltonian cycle: a round trip, if there is one', () => graphs('hamiltonian-cycle', 150, (g, last, frames) => {
  const rest = g.nodes.map(p => p.id).filter(v => v !== g.start)
  const trips = orders(rest).filter(o => [...o, g.start].every((b, i) => joined(g, i ? o[i - 1] : g.start, b)))
  const m = /round trip is ([A-Z, ]+)\./.exec(last.note)
  assert.equal(!!m, trips.length > 0)
  if (m) assert.ok(trips.some(o => [g.start, ...o, g.start].join(', ') === m[1]))
  assert.ok(frames.length < 900, `${frames.length} steps`)
}))

test('graph colouring uses the fewest colours', () => graphs('graph-colouring', 150, (g, last, frames) => {
  const colour = new Map<string, string>(last.state.nodes.map((n: any) => [n.id, n.tag]))
  for (const [a, b] of g.edges) assert.notEqual(colour.get(a), colour.get(b))
  const used = new Set(colour.values()).size
  const ids = g.nodes.map(p => p.id)
  const can = (k: number, m: number, c: Record<string, number>): boolean => k === ids.length || many(m, () => 0).some((_, x) => ids.slice(0, k).every(o => c[o] !== x || !joined(g, o, ids[k])) && can(k + 1, m, { ...c, [ids[k]]: x }))
  assert.ok(!can(0, used - 1, {}), 'one colour less is enough')
  assert.ok(frames.length < 600, `${frames.length} steps`)
}))

test('travelling salesman by branch and bound finds the shortest round trip', () => graphs('travelling-salesman-branch-and-bound', 150, (g, last) => {
  const [home, ...towns] = g.nodes.map(p => p.id)
  const long = (o: string[]) => sum([...o, home].map((b, i) => joined(g, i ? o[i - 1] : home, b)?.[2] ?? Infinity))
  const best = Math.min(...orders(towns).map(long))
  if (best === Infinity) return assert.match(last.note, /no round trip/)
  const trip = /is ([A-F, ]+), with a length of (\d+)/.exec(last.note)!
  assert.equal(Number(trip[2]), best)
  assert.equal(long(trip[1].split(', ').slice(1, -1)), best)
  slim(last, g.nodes.length > 5 ? 60 : 20)
}, true))
