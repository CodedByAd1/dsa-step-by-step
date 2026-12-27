// Runs the heap animations on many random operations, and checks them against a plain sorted list.
import test from 'node:test'
import assert from 'node:assert/strict'
import { pickInt } from '../src/engine/random.ts'
import { pseudoOf } from '../src/engine/record.ts'
import type { TreeDot } from '../src/engine/tree.ts'
import type { Op, OpsInput, Topic } from '../src/engine/types.ts'
import { checkSteps, fits, seeded, some } from './check.ts'
import minHeap from '../src/topics/min-heap/algo.ts'
import maxHeap from '../src/topics/max-heap/algo.ts'
import dAry from '../src/topics/d-ary-heap/algo.ts'
import building, { oneByOne } from '../src/topics/building-a-heap-in-linear-time/algo.ts'
import minMax from '../src/topics/min-max-heap/algo.ts'
import deap, { inMax } from '../src/topics/deap/algo.ts'
import leftist from '../src/topics/leftist-heap/algo.ts'
import skew from '../src/topics/skew-heap/algo.ts'
import binomial from '../src/topics/binomial-heap/algo.ts'
import lazy from '../src/topics/lazy-binomial-heap/algo.ts'
import fibonacci from '../src/topics/fibonacci-heap/algo.ts'
import pairing from '../src/topics/pairing-heap/algo.ts'
import both from '../src/topics/heap-and-search-tree-compared/algo.ts'

const keyOf = (n: TreeDot) => Number(n.text)
/** Every key is at least as good as its children. Returns all keys. */
function ordered(nodes: TreeDot[], why: string, max = false) {
  const at = new Map(nodes.map(n => [n.id, n]))
  for (const n of nodes) if (n.parent) {
    const up = keyOf(at.get(n.parent)!)
    assert.ok(max ? up >= keyOf(n) : up <= keyOf(n), `${n.text} is below ${up}: ${why}`)
  }
  return nodes.map(keyOf)
}
const list = (max = false) => (s: any, why: string) => {
  assert.deepEqual(s.bars.map((b: any) => b.slot), s.bars.map((_: any, i: number) => i))
  return ordered(s.nodes, why, max)
}
const kids = (nodes: TreeDot[], n: TreeDot) => nodes.filter(k => k.parent === n.id)
/** Checks that a tree of degree k has subtrees of degrees k - 1 to 0. */
function binomials(nodes: TreeDot[], why: string) {
  for (const n of nodes) {
    const below = kids(nodes, n).sort((a, b) => a.order - b.order)
    below.forEach((k, i) => assert.equal(kids(nodes, k).length, below.length - 1 - i, why))
  }
}
const degrees = (s: any) => s.tops.map((t: any) => t.degree)
const minLabel = (s: any, why: string) => {
  const roots = s.nodes.filter((n: TreeDot) => !n.parent)
  const pointed = s.tops.filter((t: any) => t.min)
  assert.equal(pointed.length, roots.length ? 1 : 0, why)
  if (roots.length) assert.equal(keyOf(roots.find((n: TreeDot) => n.id === pointed[0].id)), Math.min(...roots.map(keyOf)), why)
}

/** Checks the shape of the last picture, and returns the keys in it. */
const heaps: [Topic<OpsInput, any>, (s: any, why: string, last: string) => number[]][] = [
  [minHeap, list()],
  [maxHeap, list(true)],
  [dAry, list()],
  [minMax, (s, why) => {
    const a: number[] = s.bars.map((b: any) => b.v)
    a.forEach((v, i) => {
      for (let j = i; j; j = (j - 1) >> 1) {
        const up = (j - 1) >> 1
        assert.ok(Math.floor(Math.log2(up + 1)) % 2 ? a[up] >= v : a[up] <= v, why)
      }
    })
    return a
  }],
  [deap, (s, why) => {
    const a: number[] = [0, ...s.bars.map((b: any) => b.v)]
    s.bars.forEach((b: any, i: number) => assert.equal(b.slot, i + 1))
    for (let i = 3; i < a.length; i++) assert.ok(inMax(i) ? a[(i - 1) >> 1] >= a[i] : a[(i - 1) >> 1] <= a[i], why)
    // The smaller key of each pair is on the min side.
    for (let i = 1; i < a.length; i++) if (!inMax(i)) {
      const half = 2 ** (Math.floor(Math.log2(i + 1)) - 1)
      const j = i + half < a.length ? i + half : (i + half - 1) >> 1
      if (j) assert.ok(a[i] <= a[j], `${a[i]} and ${a[j]}: ${why}`)
    }
    return a.slice(1)
  }],
  [leftist, (s, why) => {
    const rank = (n?: TreeDot): number => {
      if (!n) return 0
      const below = kids(s.nodes, n)
      const [l, r] = [below.find(k => k.order < n.order), below.find(k => k.order > n.order)].map(rank)
      assert.ok(l >= r, why)
      assert.equal(n.tag, String(r + 1), why)
      return r + 1
    }
    rank(s.nodes.find((n: TreeDot) => !n.parent))
    return ordered(s.nodes, why)
  }],
  [skew, (s, why) => ordered(s.nodes, why)],
  [binomial, (s, why) => {
    binomials(s.nodes, why)
    assert.deepEqual(degrees(s), [...new Set(degrees(s))].sort((a: any, b: any) => b - a), why)
    return ordered(s.nodes, why)
  }],
  [lazy, (s, why, last) => {
    binomials(s.nodes, why)
    minLabel(s, why)
    if (last === 'take') assert.equal(new Set(degrees(s)).size, degrees(s).length, why)
    return ordered(s.nodes, why)
  }],
  [fibonacci, (s, why, last) => {
    minLabel(s, why)
    if (last === 'take') assert.equal(new Set(degrees(s)).size, degrees(s).length, why)
    // A node with k children has at least as many keys below it as the Fibonacci numbers say.
    const size = (n: TreeDot): number => kids(s.nodes, n).reduce((sum, k) => sum + size(k), 1)
    const least = [1, 2, 3, 5, 8, 13, 21, 34]
    for (const n of s.nodes) assert.ok(size(n) >= least[kids(s.nodes, n).length], why)
    for (const n of s.nodes) if (n.ring) assert.ok(n.parent, `a root has a mark: ${why}`)
    return ordered(s.nodes, why)
  }],
  [pairing, (s, why) => {
    assert.ok(s.tops.length <= 1)
    return ordered(s.nodes, why)
  }],
  [both, (s, why) => {
    const sorted = s.tree.toSorted((a: TreeDot, b: TreeDot) => a.order - b.order).map(keyOf)
    assert.deepEqual(sorted, sorted.toSorted((a: number, b: number) => a - b), why)
    const keys = ordered(s.heap, why)
    assert.deepEqual(keys.toSorted((a, b) => a - b), sorted, why)
    return keys
  }],
]

for (const [topic, read] of heaps) test(`${topic.slug} matches a sorted list after every operation`, () => {
  const rnd = seeded(7)
  const shown = new Set<string>()
  const names = topic.ops!.actions.map(a => a.op)
  const max = topic === maxHeap
  for (let t = 0; t < 60; t++) {
    const ops: Op[] = []
    const keys: number[] = []
    const top = t % 4 === 0 ? 6 : 99
    for (let i = 0; i < 45; i++) {
      const op = rnd() < (t % 3 ? 0.45 : 0.6) ? 'insert' : names[pickInt(0, names.length - 1, rnd)]
      // Often a key that is there, so that lowering and searching find something.
      const key = op !== 'insert' && keys.length && rnd() < 0.85 ? keys[pickInt(0, keys.length - 1, rnd)] : pickInt(1, top, rnd)
      if (op === 'insert' && topic.ops!.full!(ops, key, topic.input.max)) continue
      const next = pickInt(1, max ? 99 : Math.max(1, rnd() < 0.8 ? key - 1 : 99), rnd)
      ops.push(op === 'lower' ? [op, key, next] : op.startsWith('take') ? [op] : [op, key])
      keys.sort((a, b) => a - b)
      let out: number | undefined
      if (op === 'insert') keys.push(key)
      else if (op === 'take') out = max ? keys.pop() : keys.shift()
      else if (op === 'takeMax') out = keys.pop()
      else if (op === 'lower' && keys.includes(key) && (max ? next > key : next < key)) keys[keys.indexOf(key)] = next
      const frames = topic.run({ ops })
      const why = JSON.stringify(ops)
      const { state } = frames.at(-1)!
      assert.deepEqual(read(state, why, op).toSorted((a, b) => a - b), keys.toSorted((a, b) => a - b), why)
      assert.equal(state.gone?.key, out, why)
      for (const f of frames) shown.add(`${op}${f.line}`)
      if (t % 6 === 0 || i === 44) fits(topic, frames, Math.max(keys.length, 1), { ops })
      // Half the width of a laptop has room for fewer keys.
      if (t % 6 === 0 && topic !== both && keys.length <= topic.input.pairMax!) checkSteps(topic, some(frames), [{ w: 606, h: 170 }, { w: 560, h: 230 }], pseudoOf(topic, { ops }))
    }
  }
  // Every line of the pseudocode is used. Left out are titles, a loop whose steps show its first line, and what "beats" means.
  for (const op of names) pseudoOf(topic, { ops: [[op]] }).forEach((text, line) => {
    if (text.startsWith('  ') && !/has a child$|on a max level/.test(text)) assert.ok(shown.has(`${op}${line}`), `${op}, line ${line} is never used: ${text}`)
  })
})

test('building a heap: the result is a heap, and takes at most 2n comparisons', () => {
  const rnd = seeded(3)
  for (let t = 0; t < 200; t++) {
    const n = pickInt(2, 31, rnd)
    const values = Array.from({ length: n }, () => pickInt(1, t % 3 ? 99 : 5, rnd))
    const frames = building.run(values)
    fits(building, frames, n, values)
    const { state, counts, note } = frames.at(-1)!
    const a = state.bars.toSorted((p, q) => p.slot - q.slot).map(b => b.v)
    a.forEach((v, i) => assert.ok(!i || a[(i - 1) >> 1] >= v, `${values}`))
    assert.deepEqual(a.toSorted((p, q) => p - q), values.toSorted((p, q) => p - q))
    assert.ok(counts.Comparisons <= 2 * n && note.includes(`take ${oneByOne(values)}.`), `${values}`)
  }
})

test('the linked heaps need the promised number of steps', () => {
  const up = Array.from({ length: 31 }, (_, i): Op => ['insert', i + 1])
  const cost = (topic: Topic<OpsInput>, ops: Op[]) => topic.run({ ops }).at(-1)!.counts.Comparisons
  for (const t of [lazy, fibonacci, pairing]) assert.ok(cost(t, up) <= 1, t.slug)
  for (const t of [leftist, binomial, minHeap]) assert.ok(cost(t, [...up, ['take']]) <= 14, t.slug)
})
