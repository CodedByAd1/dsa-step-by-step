// Runs the searching and selection animations on many random lists, and checks them against simpler methods.
import test from 'node:test'
import assert from 'node:assert/strict'
import { type Order, numbers, pickInt } from '../src/engine/random.ts'
import type { Hunt, HuntState, Rank, RankState } from '../src/engine/hunt.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import { checkSteps, seeded, some } from './check.ts'
import sequential from '../src/topics/sequential-search/algo.ts'
import binary from '../src/topics/binary-search/algo.ts'
import jump from '../src/topics/jump-search/algo.ts'
import interpolation from '../src/topics/interpolation-search/algo.ts'
import exponential from '../src/topics/exponential-search/algo.ts'
import minMax from '../src/topics/finding-minimum-and-maximum-divide-and-conquer/algo.ts'
import quickselect from '../src/topics/kth-smallest-quickselect/algo.ts'
import randomized from '../src/topics/kth-smallest-randomized-select/algo.ts'
import medians from '../src/topics/kth-smallest-median-of-medians/algo.ts'
import heap from '../src/topics/kth-smallest-using-a-heap/algo.ts'
import sampling from '../src/topics/approximate-selection-by-sampling/algo.ts'

const wide = { w: 812, h: 255 }
const phone = { w: 328, h: 270 }
const compared = [{ w: 328, h: 165 }, { w: 421, h: 145 }]
/** Phones and the Compare page show shorter lists than a laptop. */
function fits(topic: Topic, frames: Frame<any>[], n: number) {
  const { phoneMax, pairMax = 0 } = topic.input
  checkSteps(topic, some(frames), [wide, ...(n <= phoneMax ? [phone, compared[0]] : []), ...(n <= pairMax ? [compared[1]] : [])])
}
const orders: Order[] = ['random', 'nearly', 'reversed', 'repeats']

const most: [Topic<Hunt, HuntState>, (n: number) => number][] = [
  [sequential, n => n],
  [binary, n => Math.floor(Math.log2(n)) + 1],
  [jump, n => { const s = Math.floor(Math.sqrt(n)); return Math.ceil(n / s) + s }],
  [interpolation, n => n],
  [exponential, n => 2 * Math.floor(Math.log2(n)) + 3],
]
for (const [topic, limit] of most) test(`${topic.slug} finds what is there, and only that`, () => {
  const rnd = seeded(3)
  const lines = new Set<number>()
  for (let t = 0; t < 700; t++) {
    const n = t < 20 ? 2 : pickInt(2, topic.input.max, rnd)
    const list = numbers(n, orders[t % 4], rnd)
    if (topic !== sequential) list.sort((a, b) => a - b)
    const goal = t % 3 ? list[pickInt(0, n - 1, rnd)] : pickInt(1, 99, rnd)
    const frames = topic.run({ list, goal })
    for (const f of frames) lines.add(f.line)
    const { state, note, counts } = frames.at(-1)!
    const done = state.bars.filter(b => b.tone === 'done')
    assert.equal(done.length, list.includes(goal) ? 1 : 0, note)
    if (done.length) assert.ok(done[0].v === goal && note.includes(`position ${done[0].slot}.`), note)
    else assert.match(note, /not in the list/)
    assert.ok(counts['Numbers read'] <= limit(n), `${topic.slug} read ${counts['Numbers read']} of ${n}`)
    // A number that has been ruled out must never be the answer.
    for (const f of frames.slice(0, -1)) if (list.includes(goal)) assert.ok(f.state.bars.some(b => b.v === goal && b.tone !== 'dim'), f.note)
    fits(topic, frames, n)
  }
  checkSteps(topic, topic.run(topic.start))
  ;(topic.pseudo as string[]).forEach((line, i) => /\b(if|else|return)\b/.test(line) && assert.ok(lines.has(i) || lines.has(i + 1), `never shown: ${line}`))
})

test('the search box and a tap on a bar give valid inputs', () => {
  assert.deepEqual(binary.text!.read(['5, 3, 9', '3'], 40), { list: [3, 5, 9], goal: 3 })
  assert.deepEqual(sequential.text!.read(['5, 3, 9', '3'], 40), { list: [5, 3, 9], goal: 3 })
  assert.match(binary.text!.read(['5, 3, 9', '100'], 40) as string, /from 1 to 99/)
  assert.match(quickselect.text!.read(['5, 3, 9', '4'], 31) as string, /to 3, the largest/)
  assert.match(quickselect.text!.read(['5', '1'], 31) as string, /Enter 2 to 31 numbers/)
  for (const topic of [sequential, binary, jump, interpolation, exponential, quickselect, randomized, medians, heap, sampling] as Topic[]) {
    const { read, show, make, size, samples } = topic.text!
    for (const s of samples) assert.notEqual(typeof read(s, topic.input.max), 'string', s.join())
    for (const n of [topic.input.min, topic.input.phoneMax, topic.input.max]) {
      const input = make!(n)
      assert.equal(size!(input), n)
      assert.deepEqual(read(show(input), n), input)
    }
  }
  const frame = binary.run(binary.start)[0].state
  const bars = binary.draw(frame, wide).filter(s => s.id.startsWith('b:'))
  assert.equal(binary.tap!(binary.start, frame, wide, bars[3].x, 100)!.goal, binary.start.list[3])
})

const selects: Topic<Rank, RankState>[] = [quickselect, randomized, medians, heap]
for (const topic of selects) test(`${topic.slug} finds the kth smallest number`, () => {
  const rnd = seeded(5)
  const lines = new Set<number>()
  for (let t = 0; t < 400; t++) {
    const n = t < 20 ? 2 : pickInt(2, topic.input.max, rnd)
    const list = numbers(n, orders[t % 4], rnd)
    const k = pickInt(1, n, rnd)
    const sorted = list.slice().sort((a, b) => a - b)
    const frames = topic.run({ list, k })
    for (const f of frames) {
      lines.add(f.line)
      assert.deepEqual(f.state.bars.map(b => b.v), list)
      assert.equal(new Set(f.state.bars.map(b => b.slot)).size, n)
    }
    const { state, note } = frames.at(-1)!
    const done = state.bars.filter(b => b.tone === 'done')
    assert.equal(done.length, 1)
    assert.equal(done[0].v, sorted[k - 1], note)
    assert.ok(note.includes(`${sorted[k - 1]}`))
    if (topic === heap) assert.deepEqual(state.bars.filter(b => b.slot < k).map(b => b.v).sort((a, b) => a - b), sorted.slice(0, k))
    else assert.equal(done[0].slot, k - 1)
    fits(topic, frames, n)
  }
  checkSteps(topic, topic.run(topic.start))
  ;(topic.pseudo as string[]).forEach((line, i) => /\b(if|else)\b/.test(line) && assert.ok(lines.has(i) || lines.has(i + 1), `never shown: ${line}`))
})

test('the smallest and largest number take 3n/2 - 2 comparisons', () => {
  const rnd = seeded(8)
  for (let t = 0; t < 300; t++) {
    const list = numbers(pickInt(2, 32, rnd), orders[t % 4], rnd)
    const frames = minMax.run(list)
    const { note, counts, state } = frames.at(-1)!
    assert.ok(note.includes(`smallest number is ${Math.min(...list)} and the largest is ${Math.max(...list)}.`), note)
    assert.equal(state.calls[0].text, `${Math.min(...list)}, ${Math.max(...list)}`)
    if (Number.isInteger(Math.log2(list.length))) assert.equal(counts.Comparisons, (3 * list.length) / 2 - 2)
    fits(minMax, frames, list.length)
  }
})

test('the sample gives a number near the kth smallest', () => {
  const rnd = seeded(9)
  let off = 0
  for (let t = 0; t < 400; t++) {
    const list = numbers(pickInt(2, 31, rnd), 'random', rnd)
    const k = pickInt(1, list.length, rnd)
    const frames = sampling.run({ list, k })
    const { note, counts } = frames.at(-1)!
    const sorted = list.slice().sort((a, b) => a - b)
    const answer = Number(note.match(/The answer is (\d+)/)![1])
    assert.ok(list.includes(answer) && counts['Numbers read'] <= Math.max(2, Math.round(2 * Math.sqrt(list.length))))
    const places = Math.min(...sorted.flatMap((v, i) => (v === answer ? [Math.abs(i + 1 - k)] : [])))
    assert.ok(places ? note.includes(`${places} place`) : /exactly/.test(note), note)
    off += places / list.length
    fits(sampling, frames, list.length)
  }
  assert.ok(off / 400 < 0.1, `the answers are ${off / 400} of the list away`)
})
