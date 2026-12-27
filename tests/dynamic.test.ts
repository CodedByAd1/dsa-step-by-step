// Runs every dynamic programming animation on many random inputs and checks it against trying every possibility.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type GraphInput, randomGraph, readGraph, writeGraph } from '../src/engine/graphs.ts'
import { numbers, pickInt, type Rnd } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import { checkSteps, seeded, some } from './check.ts'

const phone = [{ w: 328, h: 300 }, { w: 328, h: 270 }]
const laptop = [{ w: 812, h: 255 }, { w: 560, h: 230 }]

/** Runs the topic on its examples and on random inputs. `make` gets a size that fits the page, or a phone. */
async function each<I>(slug: string, times: number, make: (max: number, rnd: Rnd) => I, check: (input: I, last: Frame<any>, frames: Frame<any>[]) => void) {
  const topic: Topic<I> = (await import(`../src/topics/${slug}/algo.ts`)).default
  const rnd = seeded(slug.length * 31 + times)
  const { max, phoneMax } = topic.input
  const own = [topic.start, ...(topic.text?.samples.map(s => topic.text!.read(s, max) as I) ?? [])]
  for (let t = 0; t < times + own.length; t++) {
    const small = t === 0 || (t >= own.length && t % 2 === 0)
    const input = t < own.length ? own[t] : make(small ? phoneMax : max, rnd)
    const before = JSON.stringify(input)
    const frames = topic.run(input)
    assert.equal(JSON.stringify(input), before, `${slug} changes its input`)
    check(input, frames.at(-1)!, frames)
    for (const f of frames) assert.ok(f.note.length <= 330, `${slug}: ${f.note.length} letters: ${f.note}`)
    checkSteps(topic, t < own.length ? frames : some(frames), [...(small ? phone : []), ...laptop], pseudoOf(topic, input))
  }
}
const list = (n: number, low: number, high: number, rnd: Rnd) => Array.from({ length: n }, () => pickInt(low, high, rnd))
const sum = (a: number[]) => a.reduce((p, q) => p + q, 0)
/** The numbers on green cells, row by row. */
const green = (f: Frame<any>) => f.state.grid.cells.flat().filter((c: any) => c.tone === 'done').map((c: any) => Number(c.text))

test('Fibonacci: the answer and the number of calls are right in all three ways', () => {
  const fib = (n: number): number => (n < 2 ? n : fib(n - 1) + fib(n - 2))
  const calls = (n: number): number => (n < 2 ? 1 : 1 + calls(n - 1) + calls(n - 2))
  assert.equal(calls(30), 2692537) // the note says so
  const all = [2, 3, 4, 5, 6].flatMap(n => [{ n, way: 'Plain recursion' }, { n, way: 'With memory' }]).concat([2, 7, 12, 16, 20].map(n => ({ n, way: 'Table' })))
  let k = 0
  return each('fibonacci-recursion-memoization-and-table', all.length * 2, max => { const f = all[k++ % all.length]; return f.n <= (max < 20 ? f.way === 'Table' ? 12 : 5 : 20) ? f : all[0] }, ({ n, way }, last) => {
    assert.match(last.note, new RegExp(`^fib\\(${n}\\) = ${fib(n)},`))
    if (way === 'Table') return assert.equal(last.counts.Additions, n - 1)
    assert.equal(last.counts.Calls, way === 'With memory' ? 2 * n - 1 : calls(n))
    assert.equal(last.state.dots.length, last.counts.Calls)
    assert.equal(last.state.dots.find((d: any) => !d.parent).tag, `= ${fib(n)}`)
  })
})

test('0/1 knapsack finds the most valuable choice', () => each('0-1-knapsack', 250, (max, rnd) => ({
  items: Array.from({ length: pickInt(1, max > 8 ? 6 : 5, rnd) }, () => [pickInt(1, 9, rnd), pickInt(1, rnd() < 0.3 ? 4 : 99, rnd)] as [number, number]), size: pickInt(1, max, rnd),
}), ({ items, size }, last) => {
  let best = 0
  for (let mask = 0; mask < 1 << items.length; mask++) {
    const chosen = items.filter((_, i) => mask & (1 << i))
    if (sum(chosen.map(c => c[0])) <= size) best = Math.max(best, sum(chosen.map(c => c[1])))
  }
  const bag: number[] = last.state.rows[0].items.map((item: any) => item.id.charCodeAt(0) - 65)
  assert.equal(sum(bag.map(i => items[i][1])), best)
  assert.ok(sum(bag.map(i => items[i][0])) <= size)
  assert.equal(last.counts['Cells filled'], (items.length + 1) * (size + 1))
}))

test('matrix chain: no other brackets need less work', () => each('matrix-chain-multiplication', 200, (max, rnd) => list(pickInt(3, max, rnd), 1, rnd() < 0.3 ? 5 : 99, rnd), (p, last) => {
  const all = (i: number, j: number): number[] => (i === j ? [0] : Array.from({ length: j - i }, (_, d) => i + d).flatMap(k => all(i, k).flatMap(a => all(k + 1, j).map(b => a + b + p[i] * p[k + 1] * p[j + 1]))))
  const best = all(0, p.length - 2).reduce((a, b) => Math.min(a, b))
  assert.deepEqual(green(last), [best])
  // The brackets that are shown must really cost that much.
  let work = 0
  const stack: [number, number][] = []
  const order: string = last.state.rows[1].items[0].text
  for (const c of order) {
    if (c === ')') {
      const [right, left] = [stack.pop()!, stack.pop()!]
      assert.equal(left[1], right[0])
      work += left[0] * left[1] * right[1]
      stack.push([left[0], right[1]])
    } else if (c !== '(') stack.push([p[c.charCodeAt(0) - 65], p[c.charCodeAt(0) - 64]])
  }
  assert.equal(work, best)
  assert.deepEqual(stack, [[p[0], p.at(-1)]])
}))

test('optimal search tree: no other tree needs fewer looks', () => each('optimal-binary-search-tree', 200, (max, rnd) => {
  const n = pickInt(1, max, rnd)
  return { hits: list(n, 1, rnd() < 0.3 ? 4 : 99, rnd), misses: rnd() < 0.5 ? Array(n + 1).fill(0) : list(n + 1, 0, 30, rnd) }
}, ({ hits, misses }, last) => {
  // Counts the looks of each search in each tree. A miss looks at every key above its gap.
  const all = (i: number, j: number, depth: number): number => (i === j ? misses[i] * depth : Math.min(...Array.from({ length: j - i }, (_, d) => i + d).map(r => hits[r] * (depth + 1) + all(i, r, depth + 1) + all(r + 1, j, depth + 1))))
  const best = all(0, hits.length, 0)
  assert.deepEqual(green(last), [best])
  const { dots } = last.state
  assert.deepEqual(dots.map((d: any) => d.order).sort(), hits.map((_, i) => i))
  for (const d of dots) if (d.parent) {
    const up = dots.find((p: any) => p.id === d.parent)
    assert.equal(up.depth, d.depth - 1)
  }
  if (!misses.some(Boolean)) assert.equal(sum(dots.map((d: any) => hits[d.order] * (d.depth + 1))), best)
}))

const graphs = async (slug: string, times: number, bend: (g: GraphInput, t: number, rnd: Rnd) => GraphInput, check: (g: GraphInput, last: Frame<any>) => void) => {
  const topic: Topic<GraphInput> = (await import(`../src/topics/${slug}/algo.ts`)).default
  let t = 0
  await each<GraphInput>(slug, times, (max, rnd) => bend(randomGraph(topic.graph!, pickInt(topic.input.min, max, rnd), !!topic.graph!.directed, rnd), t++, rnd), check)
}

test('Held-Karp finds the shortest round trip', () => graphs('travelling-salesman-held-karp', 150, (g, t, rnd) => (t % 4 ? g : { ...g, edges: g.edges.filter(() => rnd() < 0.75) }), (g, last) => {
  const way = (a: string, b: string) => g.edges.find(e => e.includes(a) && e.includes(b))?.[2] ?? Infinity
  const [home, ...towns] = g.nodes.map(p => p.id)
  const orders = (left: string[]): string[][] => (left.length ? left.flatMap(a => orders(left.filter(b => b !== a)).map(rest => [a, ...rest])) : [[]])
  const long = (trip: string[]) => [...trip, home].reduce((p, b, i) => p + way(i ? trip[i - 1] : home, b), 0)
  const best = Math.min(...orders(towns).map(long))
  if (best === Infinity) return assert.match(last.note, /no round trip/)
  const trip = last.note.match(/is ([A-E, ]+), with a length of (\d+)/)!
  const walked = trip[1].split(', ')
  assert.equal(Number(trip[2]), best)
  assert.equal(long(walked.slice(1, -1)), best)
  assert.deepEqual([walked[0], walked.at(-1), walked.slice(1, -1).sort().join()], [home, home, towns.join()])
  // With two towns besides home, the trip uses each road once.
  assert.equal(last.state.edges.filter((e: any) => e.tone === 'done').length, g.nodes.length)
}))

test('multistage graph: the cheapest way, or a reason why there are no stages', () => graphs('multistage-graph', 250, (g, t, rnd) => {
  if (t % 5 === 1) return { ...g, edges: g.edges.filter(() => rnd() < 0.7) }
  if (t % 5 === 2) return { ...g, edges: g.edges.map(([a, b, w]) => (rnd() < 0.2 ? [b, a, w] : [a, b, w])) }
  if (t % 5 === 3) { const ids = g.nodes.map(p => p.id); const start = ids[pickInt(0, ids.length - 1, rnd)]; return { ...g, start, end: ids.find(id => id !== start)! } }
  return g
}, (g, last) => {
  if (/form a cycle|very next stage/.test(last.note)) return assert.equal(last.state.nodes.some((n: any) => n.tone === 'done'), false)
  const cheapest = (u: string): number => (u === g.end ? 0 : Math.min(Infinity, ...g.edges.filter(e => e[0] === u).map(e => e[2] + cheapest(e[1]))))
  const best = cheapest(g.start)
  if (best === Infinity) return assert.match(last.note, /There is no way/)
  assert.match(last.note, new RegExp(`it costs ${best}\\.$`))
  const path = last.state.rows[0].items.map((i: any) => i.text)
  assert.deepEqual([path[0], path.at(-1)], [g.start, g.end])
  assert.equal(sum(path.slice(1).map((b: string, i: number) => g.edges.find(e => e[0] === path[i] && e[1] === b)![2])), best)
}))

test('graphs with stages, and complete graphs, are what they promise', async () => {
  const { stagesOf } = await import('../src/topics/multistage-graph/algo.ts')
  const rnd = seeded(3)
  for (let t = 0; t < 400; t++) {
    const g = randomGraph({ directed: true, number: 'cost', shape: 'stages' }, pickInt(4, 12, rnd), true, rnd)
    const stage = stagesOf(g)!
    assert.ok(g.edges.every(([a, b]) => stage.get(b) === stage.get(a)! + 1))
    assert.equal(stage.get('S'), 1)
    for (const { id } of g.nodes) {
      assert.ok(id === 'T' || g.edges.some(e => e[0] === id), `${id} leads nowhere`)
      assert.ok(id === 'S' || g.edges.some(e => e[1] === id), `nothing leads to ${id}`)
    }
    const kind = { directed: true, number: 'cost', shape: 'stages' as const, ends: ['From', 'To'] }
    assert.deepEqual(readGraph(writeGraph(g, kind), 12, kind, g), { ...g, nodes: g.nodes.slice().sort((a, b) => (a.id < b.id ? -1 : 1)) })
    const n = pickInt(3, 5, rnd)
    assert.equal(randomGraph({ number: 'length', shape: 'complete' }, n, false, rnd).edges.length, (n * (n - 1)) / 2)
  }
})

test('coin change pays with the fewest coins', () => each('coin-change', 250, (max, rnd) => ({
  coins: [...new Set(list(pickInt(1, 5, rnd), rnd() < 0.5 ? 1 : 2, 12, rnd))].sort((a, b) => a - b), amount: pickInt(1, max, rnd),
}), ({ coins, amount }, last, frames) => {
  const fewest = (left: number, k: number): number => (!left ? 0 : k < 0 ? Infinity : Math.min(...Array.from({ length: Math.floor(left / coins[k]) + 1 }, (_, c) => c + fewest(left - c * coins[k], k - 1))))
  const table = frames.find(f => f.line === 7)!.state.grid.cells[0].map((c: any) => (c.text === '∞' ? Infinity : Number(c.text)))
  table.forEach((v: number, a: number) => assert.equal(v, fewest(a, coins.length - 1)))
  const paid = last.state.rows[1].items.map((i: any) => Number(i.text))
  if (table[amount] === Infinity) return assert.match(last.note, /cannot pay/)
  assert.equal(paid.length, table[amount])
  assert.equal(sum(paid), amount)
}))

test('edit distance matches plain recursion, and its changes work', () => each('edit-distance', 200, (max, rnd) => {
  const word = () => list(pickInt(1, Math.min(max, 7), rnd), 0, 3, rnd).map(i => 'ABCD'[i]).join('')
  return { x: word(), y: word() }
}, ({ x, y }, last) => {
  if (x.length < 8) {
    const least = (i: number, j: number): number => (!i || !j ? i + j : x[i - 1] === y[j - 1] ? least(i - 1, j - 1) : 1 + Math.min(least(i - 1, j - 1), least(i - 1, j), least(i, j - 1)))
    assert.equal(Number(last.state.grid.cells[x.length][y.length].text), least(x.length, y.length))
  }
  const [top, under] = last.state.rows.map((r: any) => r.items.map((i: any) => i.text))
  assert.equal(top.length, under.length)
  assert.equal(top.join('').replaceAll('–', ''), x)
  assert.equal(under.join('').replaceAll('–', ''), y)
  assert.equal(top.filter((a: string, i: number) => a !== under[i]).length, Number(last.state.grid.cells[x.length][y.length].text))
}))

test('longest increasing subsequence matches trying every choice', () => each('longest-increasing-subsequence', 200, (max, rnd) => {
  const n = pickInt(2, max, rnd)
  return numbers(n, n % 3 ? 'random' : 'repeats', rnd)
}, (a, last) => {
  const from = (i: number, low: number): number => (i === a.length ? 0 : Math.max(from(i + 1, low), a[i] > low ? 1 + from(i + 1, a[i]) : 0))
  const kept: number[] = last.state.bars.filter((b: any) => b.tone === 'done').map((b: any) => b.v)
  kept.forEach((v, i) => i && assert.ok(v > kept[i - 1]))
  if (a.length <= 16) assert.equal(kept.length, from(0, 0))
  last.state.long.forEach((l: any, i: number) => assert.ok(l.v >= 1 && l.v <= i + 1))
  assert.equal(kept.length, Math.max(...last.state.long.map((l: any) => l.v)))
  assert.equal(last.counts.Comparisons, (a.length * (a.length - 1)) / 2)
}))

test('rod cutting earns as much as any choice of cuts', () => each('rod-cutting', 200, (max, rnd) => list(pickInt(1, max, rnd), 1, rnd() < 0.5 ? 99 : 20, rnd), (price, last) => {
  const n = price.length
  let best = 0
  for (let mask = 0; mask < 1 << (n - 1); mask++) {
    let [money, size] = [0, 1]
    for (let i = 0; i < n; i++) if (i === n - 1 || mask & (1 << i)) { money += price[size - 1]; size = 1 } else size++
    best = Math.max(best, money)
  }
  assert.equal(sum(last.state.pieces.map((p: any) => p.price)), best)
  assert.equal(sum(last.state.pieces.map((p: any) => p.size)), n)
  assert.ok(last.state.pieces.every((p: any) => price[p.size - 1] === p.price))
  assert.equal(last.counts['Cuts tried'], (n * (n + 1)) / 2)
}))
