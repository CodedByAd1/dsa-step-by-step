// Runs every animation about ranges, intervals and points in a window on many inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type P, type Window } from '../src/engine/plane.ts'
import { pickInt, points, type Rnd } from '../src/engine/random.ts'
import type { Ask } from '../src/engine/ranges.ts'
import type { Stab } from '../src/engine/stabs.ts'
import type { Frame } from '../src/engine/types.ts'
import sumTree from '../src/topics/segment-tree-range-sum/algo.ts'
import fenwick from '../src/topics/fenwick-tree/algo.ts'
import { runs } from './check.ts'

const topics = { 'segment-tree-range-sum': sumTree, 'fenwick-tree': fenwick }

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
const sum = (a: number[]) => a.reduce((p, q) => p + q, 0)
const least = (a: number[]) => Math.min(...a)
const last = (text: string, before: string) => Number(new RegExp(`${before}(\\d+)[.,]`).exec(text)?.[1])

const ask = (max: number, rnd: Rnd): Ask => {
  const n = pickInt(2, max, rnd)
  const what = (['Ask', 'Ask', 'Build', 'Change'] as const)[pickInt(0, 3, rnd)]
  const a = pickInt(1, n, rnd)
  return { list: many(n, () => pickInt(1, 99, rnd)), what, a, b: what === 'Change' ? pickInt(1, 99, rnd) : pickInt(a, n, rnd) }
}
const answers = (join: (a: number[]) => number) => ({ list, what, a, b }: Ask, end: Frame<any>) => {
  if (what === 'Ask') assert.equal(last(end.note, '(?:is|−.*=) '), join(list.slice(a - 1, b)), end.note)
}
for (const slug of ['prefix-sums-static-range-sum', 'fenwick-tree', 'square-root-decomposition']) test(`${slug} finds the sum`, () => runs(slug, 200, ask, answers(sum), true))

for (const [slug, join] of [['segment-tree-range-sum', sum], ['segment-tree-range-minimum', least]] as const) test(slug, () => runs(slug, 200, ask, (input, end) => {
  answers(join)(input, end)
  const now = input.what === 'Change' ? input.list.with(input.a - 1, input.b) : input.list
  for (const x of end.state.boxes) assert.equal(Number(x.text), join(now.slice(x.lo - 1, x.hi)))
  if (input.what === 'Ask') assert.deepEqual(end.state.boxes.filter((x: any) => x.tone === 'done').flatMap((x: any) => many(x.hi - x.lo + 1, i => x.lo + i)).sort((p: number, q: number) => p - q), many(input.b - input.a + 1, i => input.a + i))
}, true))

test('the boxes of a Fenwick tree and of blocks hold the right sums', async () => {
  for (const slug of ['fenwick-tree', 'square-root-decomposition']) await runs(slug, 100, (max, rnd) => ({ ...ask(max, rnd), what: (rnd() < 0.5 ? 'Build' : 'Change') as Ask['what'] }), ({ list, what, a, b }, end) => {
    const now = what === 'Change' ? list.with(a - 1, b) : list
    for (const x of end.state.boxes) assert.equal(Number(x.text), sum(now.slice(x.lo - 1, x.hi)))
  })
})

test('sparse table', () => runs('sparse-table', 200, ask, (input, end) => {
  answers(least)(input, end)
  const now = input.what === 'Change' ? input.list.with(input.a - 1, input.b) : input.list
  end.state.grid.cells.forEach((row: any[], k: number) => row.forEach((c, i) => { if (i + 2 ** k <= now.length) assert.equal(Number(c.text), least(now.slice(i, i + 2 ** k))) }))
}, true))

test('lazy segment tree', () => runs('segment-tree-range-update-with-lazy-propagation', 300, (max, rnd) => {
  const n = pickInt(2, max, rnd)
  const range = (): [number, number] => { const a = pickInt(1, n, rnd); return [a, pickInt(a, n, rnd)] }
  return { list: many(n, () => pickInt(1, 99, rnd)), add: [...range(), pickInt(1, 99, rnd)] as [number, number, number], ask: range() }
}, ({ list, add: [from, to, more], ask: [a, b] }, end) => {
  const now = list.map((v, i) => (from <= i + 1 && i + 1 <= to ? v + more : v))
  assert.equal(last(end.note, 'is '), sum(now.slice(a - 1, b)))
  for (const x of end.state.boxes) if (x.tag) assert.equal(x.tag, `+${more}`)
}))

test('dynamic segment tree', () => runs('dynamic-segment-tree', 300, (max, rnd) => {
  const a = pickInt(1, 64, rnd)
  return { puts: many(pickInt(1, max, rnd), () => [pickInt(1, 64, rnd), pickInt(1, 99, rnd)] as [number, number]), ask: [a, pickInt(a, 64, rnd)] as [number, number] }
}, ({ puts, ask: [a, b] }, end) => {
  assert.equal(last(end.note, 'is '), sum(puts.filter(([p]) => a <= p && p <= b).map(p => p[1])))
  assert.equal(end.counts['Nodes made'], end.state.length)
}))

const stab = (max: number, rnd: Rnd): Stab => ({ spans: many(pickInt(1, max, rnd), () => { const a = pickInt(1, 16, rnd); return [a, pickInt(a, 16, rnd)] }), point: pickInt(1, 16, rnd) })
for (const slug of ['interval-tree', 'segment-tree-for-intervals-stabbing-queries']) test(`${slug} finds every interval`, () => runs(slug, 300, stab, ({ spans, point }, end) => {
  assert.deepEqual(end.state.bars.filter((b: any) => b.tone === 'done').map((b: any) => b.name), spans.flatMap(([a, b], i) => (a <= point && point <= b ? [String.fromCharCode(65 + i)] : [])))
}, true))

const window = (max: number, rnd: Rnd): Window => {
  const n = pickInt(1, max, rnd)
  // Half of the time on a coarse grid, so that many points share an x or a y.
  const loose = points(n, 2, rnd) as P[]
  const taken = new Set<string>()
  const list = rnd() < 0.5 ? loose : loose.map(p => p.map(v => Math.round(v / 20) * 20) as P).filter(p => !taken.has(String(p)) && taken.add(String(p)))
  const low = [pickInt(0, 80, rnd), pickInt(0, 80, rnd)].map(v => (rnd() < 0.5 ? Math.round(v / 20) * 20 : v)) as P
  return { points: list, low, high: low.map(v => Math.min(100, v + pickInt(0, 3, rnd) * 20)) as P }
}
for (const slug of ['point-quadtree', 'range-tree', 'r-tree']) test(`${slug} finds every point in the window`, () => runs(slug, 300, window, ({ points, low, high }, end) => {
  const inside = points.map(p => p.every((v, k) => low[k] <= v && v <= high[k]))
  assert.deepEqual(end.state.spots.map((s: any) => s.tone === 'done'), inside)
}, true))

test('region quadtree', () => runs('region-quadtree', 100, (max, rnd) => {
  const n = rnd() < 0.5 ? 4 : max
  const [full, side] = [rnd(), rnd() < 0.5 ? 2 : 1]
  const big = many(n / side, () => many(n / side, () => (rnd() < full ? '#' : '.')))
  return many(n, r => many(n, c => big[Math.floor(r / side)][Math.floor(c / side)]).join(''))
}, (pixels, end) => {
  const seen = pixels.map(r => [...r].map(() => ''))
  for (const x of end.state.nodes) if (x.tone !== 'soft') for (let r = 0; r < x.size; r++) for (let c = 0; c < x.size; c++) {
    assert.equal(seen[x.r + r][x.c + c], '')
    seen[x.r + r][x.c + c] = x.tone === 'focus' ? '#' : '.'
  }
  assert.deepEqual(seen.map(r => r.join('')), pixels)
}))

test('TV-tree finds the nearest vector', () => runs('tv-tree', 300, (max, rnd) => {
  const dims = pickInt(2, 6, rnd)
  const top = pickInt(2, 9, rnd)
  const seen = new Set<string>()
  const n = pickInt(2, max, rnd)
  while (seen.size < n) seen.add(many(dims, k => pickInt(0, k < 2 ? 3 : top, rnd)).join(''))
  return { list: [...seen].map(v => [...v].map(Number)), goal: many(dims, () => pickInt(0, 9, rnd)) }
}, ({ list, goal }, end) => {
  const all = list.map(v => sum(v.map((x, k) => Math.abs(x - goal[k]))))
  assert.equal(last(end.note, 'distance of '), least(all))
  assert.equal(all[end.note.charCodeAt(27) - 65], least(all), end.note)
}))

test('in a tree over a list every node hangs on one link, and nodes, names and numbers never touch', () => {
  for (const slug of ['segment-tree-range-sum', 'fenwick-tree'] as const) for (let n = 2; n <= 16; n++) {
    const { run, draw } = topics[slug]
    const { state } = run({ list: many(n, () => 99), what: 'Change', a: 1, b: 98 }).at(-1)!
    const sizes = [{ w: 812, h: 255 }, { w: 812, h: 380 }, ...(n <= 12 ? [{ w: 421, h: 145 }] : []), ...(n <= 10 ? [{ w: 328, h: 270 }] : [])]
    for (const box of sizes) {
      const shapes = draw(state, box)
      const at = (kind: string) => shapes.filter(s => s.id.startsWith(kind))
      const alone = state.boxes.filter((b: any) => !state.boxes.some((p: any) => p !== b && p.lo <= b.lo && b.hi <= p.hi)).length
      assert.equal(at('e:').length, state.boxes.length - alone)
      if (slug === 'segment-tree-range-sum') assert.equal(alone, 1)
      const solid = [...at('n:'), ...at('v:'), ...at('k:').map(s => ({ ...s, w: s.text!.length * 5, h: 8 }))]
      solid.forEach((p, i) => solid.slice(i + 1).forEach(q => assert.ok(
        Math.abs(p.x - q.x) >= (p.w! + q.w!) / 2 - 0.5 || Math.abs(p.y - q.y) >= (p.h! + q.h!) / 2 - 0.5, `${slug}, ${n} numbers, ${box.w}x${box.h}: ${p.id} and ${q.id} touch`)))
    }
  }
})
