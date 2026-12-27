// Runs every array, matrix and recursion animation on many random inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { add, times } from '../src/engine/matrices.ts'
import { pickInt, type Rnd } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import { checkSteps, seeded, some } from './check.ts'

const phone = [{ w: 328, h: 300 }, { w: 328, h: 270 }]
const laptop = [{ w: 812, h: 255 }, { w: 560, h: 230 }]
const compared = [{ w: 606, h: 170 }, { w: 421, h: 145 }, { w: 328, h: 165 }]
const pairs = ['maximum-subarray-divide-and-conquer', 'maximum-subarray-kadane', 'sparse-matrix-transpose-simple', 'sparse-matrix-transpose-fast', 'matrix-multiplication-standard', 'matrix-multiplication-divide-and-conquer', 'strassen-matrix-multiplication']

async function each<I>(slug: string, times: number, make: (max: number, rnd: Rnd) => I, check: (input: I, last: Frame<any>, frames: Frame<any>[]) => void) {
  const topic: Topic<I> = (await import(`../src/topics/${slug}/algo.ts`)).default
  const rnd = seeded(slug.length * 31 + times)
  const { max, phoneMax } = topic.input
  const own = [topic.start, ...topic.text!.samples.map(s => topic.text!.read(s, max) as I)]
  for (let t = 0; t < times + own.length; t++) {
    const small = t === 0 || (t >= own.length && t % 2 === 0)
    const input = t < own.length ? own[t] : make(small ? phoneMax : max, rnd)
    assert.notEqual(typeof input, 'string', `${slug}: ${input}`)
    if (t >= own.length) assert.deepEqual(topic.text!.read(topic.text!.show(input), max), input)
    const before = JSON.stringify(input)
    const frames = topic.run(input)
    assert.equal(JSON.stringify(input), before, `${slug} changes its input`)
    check(input, frames.at(-1)!, frames)
    for (const f of frames) assert.ok(f.note.length <= 330, `${slug}: ${f.note.length} letters: ${f.note}`)
    checkSteps(topic, t < own.length ? frames : some(frames), [...(small ? phone : []), ...(small && pairs.includes(slug) ? compared : []), ...laptop], pseudoOf(topic, input))
  }
}
const list = (n: number, low: number, high: number, rnd: Rnd) => Array.from({ length: n }, () => pickInt(low, high, rnd))
const matrix = (rows: number, cols: number, high: number, rnd: Rnd) => Array.from({ length: rows }, () => list(cols, 0, high, rnd))
/** The numbers of one board in the fullest arrangement. */
const board = (f: Frame<any>, id: string): number[][] => f.state.ways[0].flat().find((b: any) => b.id === id).cells.map((r: any) => r.map((c: any) => Number(c.text.replace('−', '-'))))

test('array operations give the right list and count the moves', () => each('array-operations-traverse-insert-delete', 300, (max, rnd) => {
  const values = list(pickInt(1, max, rnd), 1, 99, rnd)
  const what = (['Insert', 'Delete', 'Traverse'] as const)[pickInt(0, 2, rnd)]
  return { list: values, what, place: pickInt(0, Math.min(7, values.length - (what === 'Insert' ? 0 : 1)), rnd), value: pickInt(1, 99, rnd) }
}, ({ list: a, what, place, value }, last) => {
  const now = last.state.items.map((i: any) => i && Number(i.text))
  const want = what === 'Insert' && a.length < 8 ? a.toSpliced(place, 0, value) : what === 'Delete' ? a.toSpliced(place, 1) : a
  assert.deepEqual(now, [...want, ...Array(8 - want.length).fill(null)])
  if (what === 'Traverse') assert.match(last.note, new RegExp(`sum is ${a.reduce((p, q) => p + q, 0)}\\.`))
  else if (what === 'Delete' || a.length < 8) assert.equal(last.counts['Values moved'], a.length - place - (what === 'Delete' ? 1 : 0))
  else assert.match(last.note, /overflow/)
}))

test('address calculation agrees with counting the cells one by one', () => each('multidimensional-arrays-and-address-calculation', 200, (max, rnd) => {
  const rows = pickInt(1, 6, rnd)
  const cols = pickInt(1, Math.min(8, Math.floor(max / rows)), rnd)
  return { rows, cols, i: pickInt(0, rows - 1, rnd), j: pickInt(0, cols - 1, rnd), base: pickInt(0, 9999, rnd), size: pickInt(1, 16, rnd), order: rnd() < 0.5 ? 'By row' : 'By column' }
}, ({ rows, cols, i, j, base, size, order }, last) => {
  let address = base
  const byRow = order === 'By row'
  outer: for (let p = 0; p < (byRow ? rows : cols); p++) for (let q = 0; q < (byRow ? cols : rows); q++) {
    if ((byRow ? p : q) === i && (byRow ? q : p) === j) break outer
    address += size
  }
  assert.match(last.note, new RegExp(`= ${address}\\. No`))
  const lit = last.state.ways[0].slice(1).flat().flatMap((b: any) => b.cells[0].map((c: any, k: number) => [c.tone, b.cols[k]])).filter((c: any) => c[0] === 'done')
  assert.deepEqual(lit, [['done', String(address)]])
}))

const sparse = (max: number, rnd: Rnd) => {
  const m = matrix(pickInt(1, Math.min(6, max), rnd), pickInt(1, max, rnd), 0, rnd)
  for (let k = pickInt(1, max + 2, rnd); k > 0; k--) m[pickInt(0, m.length - 1, rnd)][pickInt(0, m[0].length - 1, rnd)] = pickInt(1, 99, rnd)
  return m
}
const triplets = (m: number[][]) => m.flatMap((row, r) => row.flatMap((v, c) => (v ? [[r, c, v]] : [])))
const turned = (m: number[][]) => m[0].map((_, c) => m.map(row => row[c]))
const flat = (rows: number[][]) => rows[0].map((_, i) => rows.map(r => r[i]))

test('triplets hold every number that is not 0', () => each('sparse-matrix-as-triplets', 200, sparse, (m, last) => {
  assert.deepEqual(flat(board(last, 't')), triplets(m))
  assert.equal(last.counts['Cells read'], m.length * m[0].length)
}))
for (const slug of ['sparse-matrix-transpose-simple', 'sparse-matrix-transpose-fast']) {
  test(`${slug} gives sorted triplets of the turned matrix`, () => each(slug, 200, sparse, (m, last) => {
    const n = triplets(m).length
    assert.deepEqual(flat(board(last, 'b')), triplets(turned(m)))
    assert.deepEqual(board(last, 'fb'), turned(m))
    assert.equal(last.counts['Triplets read'], slug.endsWith('fast') ? 2 * n : n * m[0].length)
  }))
}

const product = (a: number[][], b: number[][]) => a.map(row => b[0].map((_, c) => row.reduce((sum, v, k) => sum + v * b[k][c], 0)))
test('standard matrix multiplication is right for every shape', () => each('matrix-multiplication-standard', 200, (max, rnd) => {
  const n = pickInt(1, max, rnd)
  return { a: matrix(pickInt(1, max, rnd), n, 9, rnd), b: matrix(n, pickInt(1, max, rnd), 9, rnd) }
}, ({ a, b }, last) => {
  assert.deepEqual(board(last, 'c'), product(a, b))
  assert.equal(last.counts.Multiplications, a.length * b.length * b[0].length)
}))
const squares = (_: number, rnd: Rnd) => {
  const n = rnd() < 0.4 ? 2 : 4
  return { a: matrix(n, n, 9, rnd), b: matrix(n, n, 9, rnd) }
}
test('divide and conquer multiplication needs as many multiplications as the standard one', () => each('matrix-multiplication-divide-and-conquer', 120, squares, ({ a, b }, last) => {
  const n = a.length
  assert.deepEqual(board(last, 'c'), product(a, b))
  assert.deepEqual([last.counts.Multiplications, last.counts.Additions], [n ** 3, n * n * (n - 1)])
}))
test('Strassen multiplies with 7 products instead of 8', () => {
  /** Counts the real work of the method, down to single numbers. */
  const work = (n: number): [number, number] => (n === 1 ? [1, 0] : (([m, a]) => [7 * m, 7 * a + 18 * (n / 2) ** 2])(work(n / 2)))
  return each('strassen-matrix-multiplication', 120, squares, ({ a, b }, last) => {
    assert.deepEqual(board(last, 'c'), product(a, b))
    assert.deepEqual([last.counts.Multiplications, last.counts.Additions], work(a.length))
  })
})
test('the matrix helpers agree with the simple formula', () => {
  const rnd = seeded(5)
  for (let t = 0; t < 100; t++) {
    const [a, b] = [matrix(3, 3, 9, rnd), matrix(3, 3, 9, rnd)]
    assert.deepEqual(times(a, b), product(a, b))
    assert.deepEqual(add(add(a, b), b, -1), a)
  }
})

test('factorial: the answer, the calls and the deepest pile are right', () => each('recursion-and-the-call-stack-factorial', 11, (max, rnd) => pickInt(0, max, rnd), (n, last, frames) => {
  const answer = Array.from({ length: n }, (_, i) => i + 1).reduce((p, q) => p * q, 1)
  assert.equal(last.state.sum, `${n}! = ${answer}`)
  assert.deepEqual(last.counts, { Calls: Math.max(1, n), Multiplications: Math.max(0, n - 1) })
  assert.equal(Math.max(...frames.map(f => f.state.calls.length)), Math.max(1, n))
}))
test('Fibonacci: the answer, the calls and the stack are right', () => {
  const calls = (n: number): number => (n < 2 ? 1 : 1 + calls(n - 1) + calls(n - 2))
  return each('recursion-fibonacci', 12, (max, rnd) => pickInt(2, max, rnd), (n, last, frames) => {
    assert.match(last.note, new RegExp(`^fib\\(${n}\\) = ${[0, 1, 1, 2, 3, 5, 8][n]}\\.`))
    assert.deepEqual(last.counts, { Calls: calls(n), 'Most on the stack': n })
    assert.equal(last.state.stack.length, 0)
    // The stack is always one path from the top of the tree.
    for (const f of frames) f.state.stack.forEach((c: any, i: number) => assert.equal(f.state.dots.find((d: any) => d.id === c.id).depth, i))
  })
})
test('Euclid finds the greatest common divisor, and his squares fill the floor', () => each('euclids-gcd', 400, (max, rnd) => {
  const g = pickInt(1, 40, rnd)
  return rnd() < 0.5 ? [pickInt(1, max, rnd), pickInt(1, max, rnd)] as [number, number] : [g * pickInt(1, Math.floor(max / g), rnd), g * pickInt(1, Math.floor(max / g), rnd)] as [number, number]
}, ([a, b], last) => {
  let g = Math.min(a, b)
  while (a % g || b % g) g--
  assert.equal(last.state.tile, g)
  assert.equal(last.state.cuts.reduce((sum: number, c: any) => sum + c.times * c.side ** 2, 0), a * b)
}))
test('fast exponentiation is right and saves multiplications', () => each('fast-exponentiation', 200, (max, rnd) => {
  for (;;) {
    const [base, n] = [pickInt(1, 99, rnd), pickInt(1, max, rnd)]
    if (base ** n < 1e9) return { base, n }
  }
}, ({ base, n }, last) => {
  assert.equal(last.state.words, `${base}^${n} = ${base ** n}`)
  const bits = n.toString(2)
  assert.equal(last.counts.Multiplications, bits.length - 1 + bits.replaceAll('0', '').length)
  assert.equal((1e6).toString(2).length - 1 + (1e6).toString(2).replaceAll('0', '').length, 26) // the note says so
}))
test('Hanoi follows the rules and takes the fewest moves', () => each('tower-of-hanoi', 12, (max, rnd) => pickInt(1, max, rnd), (n, last, frames) => {
  assert.deepEqual(last.state.pegs, [[], [], Array.from({ length: n }, (_, i) => n - i)])
  assert.equal(last.counts.Moves, 2 ** n - 1)
  let before = frames[0]
  for (const f of frames) {
    for (const peg of f.state.pegs) assert.ok(peg.every((d: number, i: number) => !i || d < peg[i - 1]))
    const changed = f.state.pegs.flatMap((peg: number[], p: number) => (peg.length !== before.state.pegs[p].length ? [Math.abs(peg.length - before.state.pegs[p].length)] : []))
    assert.ok(changed.length === 0 || (changed.length === 2 && changed.every((c: number) => c === 1)))
    before = f
  }
}))

const mixed = (max: number, rnd: Rnd) => list(pickInt(2, max, rnd), rnd() < 0.2 ? -99 : -15, rnd() < 0.2 ? -1 : 15, rnd)
for (const slug of ['maximum-subarray-divide-and-conquer', 'maximum-subarray-kadane']) {
  test(`${slug} finds the largest sum`, () => each(slug, 300, mixed, (a, last) => {
    let best = -Infinity
    for (let i = 0; i < a.length; i++) for (let j = i, sum = 0; j < a.length; j++) best = Math.max(best, (sum += a[j]))
    const [from, to] = last.state.span
    assert.equal(a.slice(from, to + 1).reduce((p, q) => p + q, 0), best)
    assert.ok(last.note.includes(`its sum is ${String(best).replace('-', '−')}.`))
    assert.deepEqual(last.state.bars.flatMap((b: any, i: number) => (b.tone === 'done' ? [i] : [])), a.flatMap((_, i) => (i >= from && i <= to ? [i] : [])))
  }))
}
test('the sieve keeps exactly the primes', () => each('sieve-of-eratosthenes', 60, (max, rnd) => pickInt(2, max, rnd), (n, last) => {
  const primes = Array.from({ length: n - 1 }, (_, i) => i + 2).filter(v => !Array.from({ length: v - 2 }, (_, i) => i + 2).some(d => v % d === 0))
  assert.deepEqual(last.state.flatMap((t: string, i: number) => (t === 'done' ? [i + 2] : [])), primes)
  assert.match(last.note, new RegExp(`${primes.length} primes? up to`))
}))
