// Runs the hashing animations on many random operations, and checks them against a plain set.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { Op, OpsInput, Topic } from '../src/engine/types.ts'
import { checkSteps, fits, seeded, some } from './check.ts'
import functions, { hash } from '../src/topics/dictionary-and-hash-functions-division-multiplication-mid-square-folding/algo.ts'
import chaining from '../src/topics/separate-chaining/algo.ts'
import linear from '../src/topics/linear-probing/algo.ts'
import quadratic from '../src/topics/quadratic-probing/algo.ts'
import double from '../src/topics/double-hashing/algo.ts'
import rehashing from '../src/topics/rehashing/algo.ts'
import universal from '../src/topics/universal-hashing/algo.ts'
import perfect from '../src/topics/perfect-hashing/algo.ts'
import cuckoo from '../src/topics/cuckoo-hashing/algo.ts'
import extendible from '../src/topics/extendible-hashing/algo.ts'
import bloom from '../src/topics/bloom-filter/algo.ts'

const keysIn = (list: any[]) => list.filter(c => c && c !== 'gone').map(c => Number(c.text))
/** Reads the keys out of a picture, and checks that each one is where a search would look. */
const tables: [Topic<OpsInput, any>, (s: any, why: string) => number[]][] = [
  [chaining, s => s.chains.flatMap((c: any[], i: number) => keysIn(c).map(k => (assert.equal(k % 11, i), k)))],
  ...([[linear, 11, (k, i) => (k + i) % 11], [quadratic, 6, (k, i) => (k + i * i) % 11], [double, 11, (k, i) => ((k % 11) + i * (7 - (k % 7))) % 11]] as [Topic, number, (k: number, i: number) => number][])
    .map(([topic, tries, at]): [Topic, (s: any, why: string) => number[]] => [topic, (s, why) => {
      for (const k of keysIn(s.cells)) for (let i = 0; ; i++) {
        assert.ok(i < tries && s.cells[at(k, i)], `${k} cannot be found: ${why}`)
        if (s.cells[at(k, i)].text === String(k)) break
      }
      return keysIn(s.cells)
    }]),
  [rehashing, s => {
    const m = s.cells.length
    assert.equal(s.fresh, null)
    assert.ok(keysIn(s.cells).length / m <= 0.7)
    for (const k of keysIn(s.cells)) for (let p = k % m; s.cells[p]?.text !== String(k); p = (p + 1) % m) assert.ok(s.cells[p])
    return keysIn(s.cells)
  }],
  [cuckoo, s => s.tables.flatMap((t: any[], side: number) => t.flatMap((c, p) => {
    if (!c) return []
    const k = Number(c.text)
    assert.equal(side ? Math.floor(k / t.length) % t.length : k % t.length, p)
    return [k]
  }))],
  [extendible, s => {
    s.index.forEach((id: number, i: number) => {
      const b = s.buckets.find((x: any) => x.id === id)
      assert.equal(i % 2 ** b.depth, b.suffix)
      for (const k of keysIn(b.items)) assert.equal(k % 2 ** b.depth, b.suffix)
      assert.ok(b.depth <= s.depth && (b.items.length <= 3 || b.depth === 3))
    })
    return s.buckets.flatMap((b: any) => keysIn(b.items))
  }],
]

for (const [topic, read] of tables) test(`${topic.slug} matches a plain set after every operation`, () => {
  const rnd = seeded(5)
  const shown = new Set<string>()
  const names = topic.ops!.actions.map(a => a.op)
  let refused = 0
  for (let t = 0; t < 70; t++) {
    const ops: Op[] = []
    const keys = new Set<number>()
    // Some runs use only keys that collide.
    const pick = t % 4 === 0 ? () => 11 * pickInt(1, 9, rnd) : t % 4 === 1 ? () => 8 * pickInt(1, 12, rnd) : () => pickInt(1, t % 4 === 2 ? 30 : 99, rnd)
    for (let i = 0; i < 40; i++) {
      const op = rnd() < 0.5 ? 'insert' : names[pickInt(0, names.length - 1, rnd)]
      const key = pick()
      if (op === 'insert' && topic.ops!.full!(ops, key, topic.input.max)) continue
      ops.push([op, key])
      const had = keys.has(key)
      const frames = topic.run({ ops })
      const { state, note, counts } = frames.at(-1)!
      const why = JSON.stringify(ops)
      for (const f of frames) shown.add(`${op}${f.line}`)
      if (op === 'delete') keys.delete(key)
      if (op === 'insert') {
        if (/cannot go in/.test(note)) {
          assert.equal(topic, quadratic)
          refused++
        } else keys.add(key)
      }
      assert.deepEqual(read(state, why).sort((a, b) => a - b), [...keys].sort((a, b) => a - b), why)
      if (op === 'search') assert.equal(/^Found/.test(note), had, note)
      if (topic === cuckoo && op !== 'insert') assert.ok(counts['Places read'] <= 2)
      fits(topic, frames, keys.size, { ops })
    }
  }
  if (topic === quadratic) assert.ok(refused > 0)
  if (topic === linear || topic === double) {
    // The page stops one key earlier, but the last line must still tell the truth.
    const over = topic.run({ ops: Array.from({ length: 12 }, (_, i): Op => ['insert', i + 1]) })
    assert.match(over.at(-1)!.note, /cannot go in/)
    for (const f of over) shown.add(`insert${f.line}`)
  }
  for (const input of [topic.start, { ops: [] }]) fits(topic, topic.run(input), 1, input)
  for (const op of names) (pseudoOf(topic, { ops: [[op, 1]] }) as string[]).forEach((line, i) => {
    if (/^ +(if|else|return)\b/.test(line) && !shown.has(`${op}${i}`) && !shown.has(`${op}${i + 1}`)) assert.fail(`This line is never used in ${op}: ${line.trim()}`)
  })
})

test('cuckoo hashing always finds a home for ten keys', () => {
  const rnd = seeded(12)
  let grown = 0
  for (let t = 0; t < 4000; t++) {
    // Few different digits in base 11 make circles likely.
    const keys = new Set<number>()
    while (keys.size < 10) keys.add(11 * pickInt(0, 8, rnd) + pickInt(1, 2 + (t % 3), rnd))
    const { state } = cuckoo.run({ ops: [...keys].map((k): Op => ['insert', k]) }).at(-1)!
    assert.deepEqual(keysIn(state.tables.flat()).sort((a, b) => a - b), [...keys].sort((a, b) => a - b))
    if (state.tables[0].length > 11) grown++
  }
  assert.ok(grown > 10)
})

test('a Bloom filter never forgets a key, and says when it is wrong', () => {
  const rnd = seeded(6)
  let wrong = 0
  for (let t = 0; t < 1500; t++) {
    const keys = Array.from({ length: pickInt(0, 8, rnd) }, () => pickInt(1, 99, rnd))
    const key = t % 3 || !keys.length ? pickInt(1, 99, rnd) : keys[0]
    const ops: Op[] = [...keys.map((k): Op => ['add', k]), ['check', key]]
    const frames = bloom.run({ ops })
    const { note } = frames.at(-1)!
    if (keys.includes(key)) assert.match(note, /Here that is right/)
    else {
      assert.match(note, /certainly not|false positive/)
      if (/false positive/.test(note)) wrong++
    }
    if (t < 400) fits(bloom, frames, keys.length, { ops })
  }
  assert.ok(wrong > 20)
  for (const input of [bloom.start, { ops: [] }, { ops: bloom.start.ops.slice(0, 2) }]) fits(bloom, bloom.run(input), 1, input)
  assert.match(bloom.run(bloom.start).at(-1)!.note, /false positive/)
})

test('universal and perfect hashing place every key', () => {
  const rnd = seeded(7)
  for (let t = 0; t < 400; t++) {
    for (const topic of [universal, perfect] as Topic<number[], any>[]) {
      const list = Array.from({ length: pickInt(2, topic.input.max, rnd) }, () => pickInt(1, 99, rnd))
      const frames = topic.run(list)
      const { state, counts } = frames.at(-1)!
      const keys = [...new Set(list)].sort((a, b) => a - b)
      if (topic === universal) {
        assert.deepEqual(keysIn(state.fair.flat()).sort((a, b) => a - b), keys)
        assert.deepEqual(keysIn(state.plain.flat()).sort((a, b) => a - b), keys)
      } else {
        assert.deepEqual(keysIn(state.groups.flatMap((g: any) => g.table ?? [])).sort((a, b) => a - b), keys)
        assert.ok(counts['Places used'] < 4 * keys.length)
        assert.ok(state.groups.every((g: any) => !g.crash && (g.table?.length ?? 0) === g.keys.length ** 2))
      }
      checkSteps(topic, some(frames), [{ w: 812, h: 255 }, ...(list.length <= topic.input.phoneMax ? [{ w: 328, h: 270 }] : [])])
    }
  }
  for (const topic of [universal, perfect] as Topic[]) {
    assert.deepEqual(topic.run(topic.start), topic.run(topic.start), 'the first run must always be the same')
    checkSteps(topic, topic.run(topic.start))
  }
})

test('the four hash functions give the places that textbooks give', () => {
  const at = (key: number, method: string, m: number) => hash({ key, method, m })
  assert.equal(at(1234, 'division', 97), 70)
  assert.equal(at(123456, 'multiplication', 10000), 41) // from Introduction to Algorithms
  assert.equal(at(3205, 'mid-square', 100), 72) // 3205 squared is 10272025
  assert.equal(at(123456, 'folding', 1000), 579)
  const rnd = seeded(2)
  const { read, show, samples } = functions.text!
  for (const s of samples) assert.deepEqual(show(read(s, 6) as any), s)
  assert.match(read(['1234567', 'division', '10'], 6) as string, /1 to 6 digits/)
  assert.match(read(['12', 'division', '1'], 6) as string, /2 to 1000/)
  for (let t = 0; t < 3000; t++) {
    const input = { key: pickInt(1, 10 ** pickInt(1, 6, rnd) - 1, rnd), method: ['division', 'multiplication', 'mid-square', 'folding'][t % 4], m: pickInt(2, 1000, rnd) }
    const place = hash(input)
    assert.ok(Number.isInteger(place) && place >= 0 && place < input.m)
    const frames = functions.run(input)
    assert.ok(frames.at(-2)!.note.includes(`goes to place ${place}.`))
    checkSteps(functions, frames, [{ w: 812, h: 255 }, { w: 328, h: 270 }], pseudoOf(functions, input))
  }
})
