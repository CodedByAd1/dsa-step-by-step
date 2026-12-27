// Checks the pages about the analysis of algorithms: every formula is compared with counted steps.
import test from 'node:test'
import assert from 'node:assert/strict'
import { bounds, compare } from '../src/topics/growth-of-functions-o-omega-and-theta/algo.ts'
import { looks } from '../src/topics/best-average-and-worst-case/algo.ts'
import { solve as recurrence } from '../src/topics/recurrences-substitution-and-iteration/algo.ts'
import { rows } from '../src/topics/recursion-tree-method/algo.ts'
import { master } from '../src/topics/master-theorem/algo.ts'
import { expected } from '../src/topics/probability-distributions-and-expected-cost/algo.ts'
import { solve as pay } from '../src/topics/design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking/algo.ts'
import { list, measure, sorts } from '../src/topics/sorting-time-laboratory-measure-and-plot-running-time/algo.ts'
import { prices } from '../src/topics/amortized-analysis-dynamic-array/algo.ts'
import { brief, nice } from '../src/engine/chart.ts'
import { pickInt } from '../src/engine/random.ts'
import { runs } from './check.ts'

const many = <T>(n: number, make: (i: number) => T) => Array.from({ length: n }, (_, i) => make(i))
const close = (a: number, b: number, by = 1e-9) => assert.ok(Math.abs(a - b) <= by, `${a} and ${b}`)

test('numbers for the axes', () => {
  assert.deepEqual([1, 3, 7, 12, 0.4, 2000].map(nice).map(v => Number(v.toFixed(6))), [1, 5, 10, 20, 0.5, 2000])
  assert.deepEqual([1234, 2.5, 0.0312, -4, 3.5e6].map(brief), ['1,234', '2.5', '0.031', '−4', '3.5 million'])
})

const F: Record<string, (n: number) => number> = { '3n + 10': n => 3 * n + 10, '2n² + 5n': n => 2 * n * n + 5 * n, 'n log₂ n + 4n': n => n * Math.log2(n) + 4 * n, '100 log₂ n': n => 100 * Math.log2(n), 'n³ / 10': n => n ** 3 / 10, '2ⁿ': n => 2 ** n }
const G: Record<string, (n: number) => number> = { 1: () => 1, 'log₂ n': Math.log2, n: n => n, 'n log₂ n': n => n * Math.log2(n), 'n²': n => n * n, 'n³': n => n ** 3, '2ⁿ': n => 2 ** n }
const pairs = Object.keys(F).flatMap(f => Object.keys(G).map(g => ({ f, g })))
const value = (text: string) => { const [a, b = 1] = text.split('/').map(Number); return a / b }
test('growth: the factors really hold, and the answer is right', () => runs('growth-of-functions-o-omega-and-theta', pairs.length, (() => { let i = 0; return () => pairs[i++ % pairs.length] })(), (p, end) => {
  const { upper, lower } = bounds(p)
  const [f, g] = [F[p.f], G[p.g]]
  if (upper) for (let n = upper.from; n < 1000; n++) assert.ok(f(n) <= value(upper.name) * g(n) * (1 + 1e-6), `${p.f} ${p.g} ${n}`)
  if (lower) for (let n = lower.from; n < 1000; n++) assert.ok(f(n) * (1 + 1e-6) >= value(lower.name) * g(n), `${p.f} ${p.g} ${n}`)
  // With much larger n the ratio falls to 0, grows without end, or stays.
  const [a, b] = [f(500) / g(500), f(1000) / g(1000)]
  assert.equal(compare(p) > 0 ? b > a * 1.05 : compare(p) < 0 ? b < a * 0.95 : b > a * 0.9 && b < a * 1.1, true, `${p.f} ${p.g}`)
  assert.ok(/= Θ/.test(end.note) === (compare(p) === 0))
}))

test('best, average and worst case', () => runs('best-average-and-worst-case', 40, (max, rnd) => ({ binary: rnd() < 0.5, n: pickInt(1, max, rnd) }), ({ binary, n }, end) => {
  const all = many(n, i => {
    if (!binary) return i + 1
    let [low, high, count] = [0, n, 0]
    for (;;) {
      count++
      const mid = Math.floor((low + high - 1) / 2)
      if (mid === i) return count
      if (mid < i) low = mid + 1
      else high = mid
    }
  })
  assert.deepEqual(many(n, i => looks(binary, n, i)), all)
  assert.deepEqual(end.state.levels.map((l: any) => l.at), [Math.max(...all), all.reduce((a, b) => a + b, 0) / n, 1])
}))

test('recurrences: every formula is right', () => runs('recurrences-substitution-and-iteration', 21, (() => { let i = 0; return () => ({ rule: i % 7, n: [4, 8, 16][Math.floor(i++ / 7) % 3] }) })(), t => {
  const { value, formula } = recurrence(t)
  close(value, formula)
}))

test('recursion tree', () => runs('recursion-tree-method', 80, (max, rnd) => {
  const [a, b, k] = [pickInt(1, 4, rnd), pickInt(2, 4, rnd), pickInt(0, 2, rnd)]
  let levels = pickInt(1, 4, rnd)
  while (a ** levels > max) levels--
  return { a, b, k, levels }
}, (t, end) => {
  const T = (n: number): number => n ** t.k + (n > 1 ? t.a * T(n / t.b) : 0)
  assert.equal(rows(t).reduce((sum, r) => sum + r.sum, 0), T(t.b ** t.levels))
  assert.equal(end.state.total, T(t.b ** t.levels))
}))

const rules = many(9 * 8 * 4, i => ({ a: (i % 9) + 1, b: (Math.floor(i / 9) % 8) + 2, k: Math.floor(i / 72) }))
test('master theorem: the answer grows like the recurrence', () => runs('master-theorem', rules.length, (() => { let i = 0; return () => rules[i++ % rules.length] })(), r => {
  const { p, way } = master(r)
  const grows = (m: number) => (way === 1 ? r.a ** m : way === 2 ? r.b ** (r.k * m) * m : r.b ** (r.k * m))
  let [t, before] = [1, 1]
  const ratio: number[] = []
  for (let m = 1; m <= 60; m++) {
    t = r.a * before + r.b ** (r.k * m)
    before = t
    ratio.push(t / grows(m))
  }
  // T(n) divided by the answer settles down at a fixed number.
  assert.ok(ratio[59] > 0.1 && ratio[59] < 100 && Math.abs(ratio[59] / ratio[49] - 1) < 0.35, `${JSON.stringify(r)} ${ratio[59]}`)
  close(r.b ** p, r.a, 1e-6)
}))

test('expected cost', () => runs('probability-distributions-and-expected-cost', 80, (max, rnd) => many(pickInt(2, max, rnd), () => pickInt(1, 99, rnd)), (weights, end, frames) => {
  const every = weights.flatMap((w, i) => Array(w).fill(i + 1))
  close(expected(weights), every.reduce((a, b) => a + b, 0) / every.length)
  const tried = Number(/: ([\d.]+) looks after/.exec(frames.at(-2)!.note)![1])
  close(tried, expected(weights), 0.35)
  assert.ok(expected([...weights].sort((a, b) => b - a)) <= expected(weights) + 1e-9)
}))

test('four strategies for coins', () => runs('design-strategies-compared-divide-and-conquer-greedy-dynamic-programming-backtracking', 200, (max, rnd) => ({ coins: [1, ...new Set(many(pickInt(0, 3, rnd), () => pickInt(2, 15, rnd)))].sort((a, b) => a - b), amount: pickInt(1, max, rnd) }), (p, end) => {
  const s = pay(p)
  const fewest = (a: number): number => (a ? 1 + Math.min(...p.coins.filter(c => c <= a).map(c => fewest(a - c))) : 0)
  const best = fewest(p.amount)
  let calls = 0
  const cut = (a: number) => {
    calls++
    if (!p.coins.includes(a)) for (let l = 1; l <= a / 2; l++) { cut(l); cut(a - l) }
  }
  cut(p.amount)
  assert.equal(s.cut[p.amount].calls, calls)
  for (const used of [s.cut[p.amount].used, s.greedy, s.table, s.found.at(-1)!]) assert.ok(used.reduce((a, b) => a + b) === p.amount && used.every(c => p.coins.includes(c)))
  for (const used of [s.cut[p.amount].used, s.table, s.found.at(-1)!]) assert.equal(used.length, best)
  assert.deepEqual(end.state.ways.map((w: any) => w.best), [true, s.greedy.length === best, true, true])
}))

test('sorting laboratory', async () => {
  for (const order of [0, 1, 2, 3]) for (const [name, , sort] of sorts) for (const n of [1, 2, 9, 50]) {
    assert.deepEqual(sort(list(n, order), (x, y) => x < y), list(n, order).sort((a, b) => a - b), name)
  }
  const [selection, insertion, quick] = measure({ order: 1, most: 80 }).map(l => l.at(-1)![1])
  assert.deepEqual([selection, insertion, quick], [80 * 79 / 2, 79, 80 * 79 / 2])
  let i = 0
  await runs('sorting-time-laboratory-measure-and-plot-running-time', 12, () => ({ order: i % 4, most: [80, 160, 400][i++ % 3] }), () => {})
})

const total = (list: number[]) => list.reduce((a, b) => a + b, 0)
/** The savings after each operation. */
const bank = (costs: number[], paid: number) => costs.map((_, i) => paid * (i + 1) - total(costs.slice(0, i + 1)))
test('multipop', () => runs('amortized-analysis-stack-with-multipop', 150, (max, rnd) => {
  let size = 0
  return many(pickInt(1, max, rnd), () => {
    const job = size === 8 || rnd() < 0.3 ? pickInt(1, 9, rnd) : 0
    size = job ? Math.max(0, size - job) : size + 1
    return job
  })
}, (jobs, end) => {
  let size = 0
  const costs = jobs.map(j => { const c = j ? Math.min(j, size) : 1; size += j ? -c : 1; return c })
  assert.deepEqual(end.state.costs.costs, costs)
  assert.equal(end.state.items.length, size)
  assert.ok(bank(costs, 2).every(v => v >= 0))
}))
test('binary counter', () => runs('amortized-analysis-binary-counter', 40, (max, rnd) => pickInt(1, max, rnd), (n, end) => {
  assert.equal(end.state.bits.reduce((sum: number, b: number, i: number) => sum + b * 2 ** i, 0), n)
  assert.deepEqual(end.state.costs.costs, many(n, i => (i ^ (i + 1)).toString(2).length))
  assert.deepEqual(bank(end.state.costs.costs, 2), many(n, i => (i + 1).toString(2).replace(/0/g, '').length))
}))
test('dynamic array', () => runs('amortized-analysis-dynamic-array', 40, (max, rnd) => ({ twice: rnd() < 0.5, n: pickInt(1, max, rnd) }), (g, end) => {
  assert.deepEqual(end.state.costs.costs, prices(g))
  assert.deepEqual(prices(g), many(g.n, i => (i > 0 && (g.twice ? Number.isInteger(Math.log2(i)) : i % 2 === 1) ? i + 1 : 1)))
  assert.ok(!g.twice || bank(prices({ twice: true, n: 5000 }), 3).every(v => v >= 0))
}))
