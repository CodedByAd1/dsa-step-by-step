// Runs every animation of the category Randomized algorithms on many inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { times } from '../src/engine/matrices.ts'
import { fromSeed, pickInt, readSeed } from '../src/engine/random.ts'
import { each, runs } from './check.ts'

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
const seed = (rnd: () => number) => pickInt(1, 999, rnd)

test('a seed always gives the same numbers, and they are spread evenly', () => {
  assert.deepEqual([many(5, fromSeed(7)), readSeed(' 42 '), readSeed('0'), readSeed('1234')], [many(5, fromSeed(7)), 42, 0, 0])
  const firsts = many(999, i => pickInt(0, 9, fromSeed(i + 1)))
  for (let v = 0; v < 10; v++) assert.ok(Math.abs(firsts.filter(f => f === v).length - 100) < 45, `${v} comes first ${firsts.filter(f => f === v).length} times`)
})

test('Las Vegas is always right, and Monte Carlo keeps to its time', () => runs('las-vegas-and-monte-carlo-compared', 200, (max, rnd) => {
  const boxes = many(pickInt(2, max, rnd), () => (rnd() < 0.4 ? 1 : 0))
  boxes[pickInt(0, boxes.length - 1, rnd)] = 1
  return { boxes, tries: pickInt(1, 6, rnd), seed: seed(rnd) }
}, ({ boxes, tries }, end) => {
  assert.ok(end.counts['Monte Carlo picks'] <= tries)
  const [vegas, , table] = end.state.ways[0]
  assert.equal(vegas[0].cells[0].filter((c: any) => c.tone === 'done').length, 1)
  const [first, second] = table[0].cells.map((r: any) => r.map((c: any) => Number(c.text)))
  const p = boxes.filter(b => b).length / boxes.length
  assert.equal(first[0], 1000)
  assert.ok(Math.abs(first[1] - 1 / p) < 0.8, `${first[1]} picks instead of ${1 / p}`)
  assert.ok(Math.abs(second[0] / 1000 - (1 - (1 - p) ** tries)) < 0.08)
  assert.ok(second[2] <= tries)
}))

test('pi', () => runs('estimating-pi', 60, (max, rnd) => ({ darts: pickInt(10, max, rnd), seed: seed(rnd) }), ({ darts }, end) => {
  const inside = end.state.darts.filter(([x, y]: number[]) => Math.hypot(x, y) <= 1).length
  assert.equal(end.state.darts.length, darts)
  assert.equal(end.counts.Inside, inside)
  assert.ok(end.note.includes((4 * inside / darts).toFixed(3)))
  assert.ok(Math.abs(4 * inside / darts - Math.PI) < 9 / Math.sqrt(darts))
}))

test('Miller-Rabin never calls a prime “not prime”', async () => {
  let fooled = 0
  await runs('miller-rabin-primality-test', 900, (_, rnd) => ({ n: pickInt(5, rnd() < 0.3 ? 60 : 9999, rnd), rounds: pickInt(1, 5, rnd), seed: seed(rnd) }), ({ n }, end) => {
    const prime = many(Math.floor(Math.sqrt(n)) - 1, i => i + 2).every(p => n % p)
    if (/is not prime/.test(end.note)) assert.ok(!prime)
    else if (prime) assert.match(end.note, /really is prime/)
    else { assert.match(end.note, /was fooled/); fooled++ }
  })
  assert.ok(fooled < 30, `fooled ${fooled} times`)
})

test('minimum cut', () => each('kargers-minimum-cut', 300, (g, frames) => {
  const { state, note, counts } = frames.at(-1)!
  const ids = g.nodes.map(n => n.id)
  let least = Infinity
  for (let set = 1; set < 2 ** ids.length - 1; set++) least = Math.min(least, g.edges.filter(([a, b]) => !(set & (1 << ids.indexOf(a))) !== !(set & (1 << ids.indexOf(b)))).length)
  assert.equal(counts['Best cut'] === least, !/luck was missing/.test(note), note)
  // The red edges really split the graph.
  const red = state.edges.filter(e => e.tone === 'red')
  assert.equal(red.length, counts['Best cut'])
  const seen = new Set([ids[0]])
  for (const u of seen) for (const e of state.edges) if (e.tone !== 'red' && (e.a === u || e.b === u)) seen.add(e.a).add(e.b)
  assert.ok(seen.size < ids.length)
}))

test('Freivalds never rejects a right product', () => runs('freivalds-matrix-check', 300, (max, rnd) => {
  const n = pickInt(2, max, rnd)
  const any = () => many(n, () => many(n, () => pickInt(0, 9, rnd)))
  const [a, b] = [any(), any()]
  const c = times(a, b)
  if (rnd() < 0.6) c[pickInt(0, n - 1, rnd)][pickInt(0, n - 1, rnd)] += pickInt(1, 9, rnd)
  return { a, b, c, seed: seed(rnd) }
}, ({ a, b, c }, end) => {
  const right = JSON.stringify(times(a, b)) === JSON.stringify(c)
  assert.match(end.note, right ? /so C is probably right/ : /that is certain|was fooled/)
}))

test('shuffle keeps all cards, and every order is equally likely', async () => {
  await runs('fisher-yates-shuffle', 200, (max, rnd) => ({ list: many(pickInt(2, max, rnd), () => pickInt(1, 99, rnd)), seed: seed(rnd) }), ({ list }, end) => {
    const sort = (l: number[]) => l.slice().sort((a, b) => a - b)
    assert.deepEqual(sort(end.state.items.map((i: any) => Number(i.text))), sort(list))
    assert.ok(end.state.items.every((i: any) => i.tone === 'done'))
  })
  const { default: topic } = await import('../src/topics/fisher-yates-shuffle/algo.ts')
  const orders: Record<string, number> = {}
  for (let s = 1; s <= 999; s++) {
    const key = topic.run({ list: [1, 2, 3], seed: s }).at(-1)!.state.items.map(i => i!.text).join('')
    orders[key] = (orders[key] ?? 0) + 1
  }
  assert.equal(Object.keys(orders).length, 6)
  for (const n of Object.values(orders)) assert.ok(Math.abs(n - 166) < 50, JSON.stringify(orders))
})

test('reservoir sampling keeps k numbers, and each has the same chance', async () => {
  await runs('reservoir-sampling', 300, (max, rnd) => ({ list: many(pickInt(2, max, rnd), () => pickInt(1, 99, rnd)), k: pickInt(1, 6, rnd), seed: seed(rnd) }), ({ list, k }, end) => {
    const kept = end.state.kept.items.filter(Boolean)
    assert.equal(kept.length, Math.min(k, list.length))
    assert.equal(new Set(kept.map((i: any) => i.id)).size, kept.length)
    for (const i of kept) assert.equal(i.text, String(list[Number(i.id.slice(1))]))
  })
  const { default: topic } = await import('../src/topics/reservoir-sampling/algo.ts')
  const count = Array(8).fill(0)
  for (let s = 1; s <= 999; s++) for (const i of topic.run({ list: [1, 2, 3, 4, 5, 6, 7, 8], k: 2, seed: s }).at(-1)!.state.kept.items) count[Number(i!.text) - 1]++
  for (const n of count) assert.ok(Math.abs(n - 250) < 60, String(count))
})
