// Runs every greedy and compression animation on many random inputs and checks it against a simple method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { joinAll } from '../src/engine/joins.ts'
import { pickInt, type Rnd } from '../src/engine/random.ts'
import { runs } from './check.ts'

const many = <T>(n: number, make: () => T) => Array.from({ length: n }, make)
const subsets = <T>(a: T[]) => Array.from({ length: 1 << a.length }, (_, m) => a.filter((_, i) => m & (1 << i)))
const text = (max: number, kinds: number, rnd: Rnd) => ({ text: many(pickInt(2, max, rnd), () => String.fromCharCode(65 + pickInt(0, kinds - 1, rnd))).join('') })
const texts = (f: { state: any }, row: number): string[] => f.state.rows[row].cells.map((c: any) => c.text)

test('fractional knapsack takes the best value', () => runs('fractional-knapsack', 250, (max, rnd) => ({ items: many(pickInt(1, max, rnd), () => [pickInt(1, 40, rnd), pickInt(1, 99, rnd)] as [number, number]), size: pickInt(1, 60, rnd) }), ({ items, size }, last) => {
  // Cut everything into single kilograms and take the best ones.
  const pieces = items.flatMap(([kg, v]) => Array(kg).fill(v / kg) as number[]).sort((a, b) => b - a).slice(0, size)
  assert.ok(Math.abs(last.counts.Value - pieces.reduce((a, b) => a + b, 0)) < 0.02)
  assert.equal(last.state.bag.reduce((a: number, b: any) => a + b.kg, 0), Math.min(size, items.reduce((a, i) => a + i[0], 0)))
}))

test('activity selection takes as many as possible', () => runs('activity-selection', 250, (max, rnd) => many(pickInt(1, Math.min(9, max), rnd), () => {
  const from = pickInt(0, 20, rnd)
  return [from, pickInt(from + 1, 24, rnd)] as [number, number]
}), (times, last) => {
  const fits = (s: [number, number][]) => s.every((a, i) => s.every((b, j) => i === j || a[1] <= b[0] || b[1] <= a[0]))
  assert.equal(last.counts.Chosen, Math.max(...subsets(times).filter(fits).map(s => s.length)))
  assert.ok(fits(last.state.spans.filter((s: any) => s.tone === 'done').map((s: any) => [s.from, s.to])))
}))

test('job sequencing earns the most', () => runs('job-sequencing-with-deadlines-greedy', 250, (max, rnd) => many(pickInt(1, max, rnd), () => [pickInt(1, 8, rnd), pickInt(1, 200, rnd)] as [number, number]), (jobs, last) => {
  const fits = (s: [number, number][]) => [...s].sort((a, b) => a[0] - b[0]).every((j, i) => j[0] > i)
  assert.equal(last.counts.Profit, Math.max(...subsets(jobs).filter(fits).map(s => s.reduce((a, j) => a + j[1], 0))))
}, true))

/** The least total weight of all ways to join, by trying every pair. */
function least(a: number[]): number {
  if (a.length < 2) return 0
  let best = Infinity
  a.forEach((x, i) => a.slice(i + 1).forEach((y, k) => { best = Math.min(best, x + y + least([...a.filter((_, m) => m !== i && m !== i + 1 + k), x + y])) }))
  return best
}
test('joining the two lightest is never beaten', () => runs('optimal-merge-pattern', 120, (max, rnd) => many(pickInt(2, max, rnd), () => pickInt(1, 99, rnd)), (a, last) => {
  if (a.length < 7) assert.equal(last.counts['Records moved'], least(a))
  assert.equal(last.state.nodes.length, 2 * a.length - 1)
  assert.equal(last.state.nodes.filter((n: any) => !n.parent).length, 1)
}))

test('Huffman codes can be read back and are as short as possible', () => runs('huffman-coding', 200, (max, rnd) => text(max, max > 14 ? 12 : 8, rnd), ({ text: s }, last) => {
  const codes: Record<string, string> = Object.fromEntries(last.state.rows[0].items.map((i: any) => i.text.split(' ')))
  const bits = [...s].map(c => codes[c]).join('')
  assert.equal(last.counts['Bits written'], bits.length)
  let [word, back] = ['', '']
  for (const b of bits) {
    word += b
    const c = Object.keys(codes).find(k => codes[k] === word)
    if (c) [word, back] = ['', back + c]
  }
  assert.equal(back, s)
  const counts = Object.keys(codes).map(c => [...s].filter(x => x === c).length)
  if (counts.length > 1 && counts.length < 7) assert.equal(bits.length, least(counts))
}, true))
test('a tree of joins keeps every leaf', () => assert.equal(joinAll([{ name: 'A', weight: 3 }]).waiting(0).length, 1))

test('run-length encoding can be undone', () => runs('run-length-encoding', 200, (max, rnd) => text(max, 3, rnd), ({ text: s }, last) => {
  assert.equal(texts(last, 1).map(t => t.slice(-1).repeat(Number(t.slice(0, -1)))).join(''), s)
  assert.deepEqual(texts(last, 1), last.state.rows[1].plan)
}, true))

test('LZ77 can be undone', () => runs('lz77', 300, (max, rnd) => text(max, pickInt(1, 5, rnd), rnd), ({ text: s }, last) => {
  let back = ''
  for (const t of texts(last, 1)) {
    const [, b, n, c] = t.match(/\((\d+),(\d+),(.)\)/)!
    for (let k = 0; k < Number(n); k++) back += back[back.length - Number(b)]
    back += c
  }
  assert.equal(back, s)
  assert.deepEqual(texts(last, 1), last.state.rows[1].plan)
}, true))

test('LZW can be undone with the numbers alone', () => runs('lzw', 300, (max, rnd) => text(max, pickInt(1, 5, rnd), rnd), ({ text: s }, last) => {
  const book = new Map(Array.from({ length: 26 }, (_, i) => [i + 1, String.fromCharCode(65 + i)]))
  const codes = texts(last, 1).map(Number)
  let old = book.get(codes[0])!
  let back = old
  for (const c of codes.slice(1)) {
    const word = book.get(c) ?? old + old[0]
    back += word
    book.set(27 + book.size - 26, old + word[0])
    old = word
  }
  assert.equal(back, s)
  assert.deepEqual(texts(last, 1), last.state.rows[1].plan)
  assert.deepEqual(texts(last, 2), last.state.rows[2].plan)
}, true))

test('the Burrows-Wheeler transform is right and gives the text back', () => runs('burrows-wheeler-transform', 200, (max, rnd) => text(max, 4, rnd), ({ text: s }, last, frames) => {
  const t = `${s}$`
  const want = [...t].map((_, i) => t.slice(i) + t.slice(0, i)).sort().map(r => r.at(-1)).join('')
  assert.ok(frames.some(f => f.note.includes(`top to bottom: ${want}.`)))
  assert.match(last.note, new RegExp(`The text is ${s},`))
}))

test('the number of arithmetic coding gives the text back', () => runs('arithmetic-coding', 250, (max, rnd) => text(max, 5, rnd), ({ text: s }, last) => {
  let v = Number(last.note.match(/0(\.\d+)?/)![0])
  const letters = [...new Set(s)].sort()
  let back = ''
  for (let k = 0; k < s.length; k++) {
    let low = 0
    for (const c of letters) {
      const w = [...s].filter(x => x === c).length / s.length
      if (v < low + w - 1e-9 || c === letters.at(-1)) { back += c; v = (v - low) / w; break }
      low += w
    }
  }
  assert.equal(back, s)
}))
