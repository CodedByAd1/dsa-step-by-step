// Runs every animation on many random inputs and checks it against a separate, simpler method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { graph, numbers, points, pickInt, type Order, type Rnd } from '../src/engine/random.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import type { BarsState } from '../src/engine/bars.ts'
import bubble from '../src/topics/bubble-sort/algo.ts'
import cocktail from '../src/topics/cocktail-sort/algo.ts'
import selection from '../src/topics/selection-sort/algo.ts'
import insertion from '../src/topics/insertion-sort/algo.ts'
import shell from '../src/topics/shell-sort/algo.ts'
import merge from '../src/topics/merge-sort/algo.ts'
import quick from '../src/topics/quick-sort-lomuto-partition/algo.ts'
import hoare from '../src/topics/quick-sort-hoare-partition/algo.ts'
import randomized from '../src/topics/randomized-quick-sort/algo.ts'
import threeWay from '../src/topics/three-way-quick-sort/algo.ts'
import heap from '../src/topics/heap-sort/algo.ts'
import counting from '../src/topics/counting-sort/algo.ts'
import radix from '../src/topics/radix-sort/algo.ts'
import bucket from '../src/topics/bucket-sort/algo.ts'
import tree from '../src/topics/tree-sort/algo.ts'
import tim from '../src/topics/timsort/algo.ts'
import intro from '../src/topics/introsort/algo.ts'
import external from '../src/topics/external-merge-sort/algo.ts'
import avl, { type Op } from '../src/topics/avl-tree/algo.ts'
import dijkstra from '../src/topics/dijkstra-heap-version/algo.ts'
import lcs from '../src/topics/longest-common-subsequence/algo.ts'
import kd from '../src/topics/k-d-tree/algo.ts'

function seeded(seed: number): Rnd {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 2 ** 32
  }
}

/** Things that must hold for every step of every topic, on a phone and on a wide screen. */
function checkSteps(topic: Topic, frames: Frame<any>[], sizes = [{ w: 336, h: topic.tall ? 430 : 300 }, { w: 860, h: 440 }]) {
  assert.ok(frames.length > 0)
  for (const f of frames) {
    assert.ok(topic.pseudo[f.line]?.trim(), `${topic.slug}: line ${f.line} is empty`)
    assert.ok(f.note && !/undefined|NaN|Infinity|null/.test(f.note), `${topic.slug}: bad sentence "${f.note}"`)
    for (const box of sizes) {
      const shapes = topic.draw(f.state, box)
      assert.equal(new Set(shapes.map(s => s.id)).size, shapes.length, `${topic.slug}: two shapes share an id`)
      for (const s of shapes) {
        for (const [k, v] of Object.entries(s)) if (typeof v === 'number') assert.ok(Number.isFinite(v), `${topic.slug}: ${s.id}.${k} is ${v}`)
        if (!s.clip) assert.ok(s.x >= -1 && s.x <= box.w + 1 && s.y >= -1 && s.y <= box.h + 1, `${topic.slug}: ${s.id} is off the stage at ${s.x},${s.y} in ${box.w}x${box.h}: ${f.note}`)
      }
    }
  }
}
const some = <T>(frames: T[]) => (frames.length < 12 ? frames : [frames[0], ...frames.filter((_, i) => i % Math.ceil(frames.length / 10) === 0), frames.at(-1)!])

/** Lines that compare two numbers. Where one line covers a whole method, such as a call to insertion sort, the list is empty. */
const compares: [Topic<number[], any>, number[]][] = [
  [bubble, [4]], [cocktail, [5, 9]], [selection, [4]], [insertion, [4]], [shell, [6]], [merge, [11]], [quick, [10]], [hoare, [10, 11]], [randomized, [12]],
  [threeWay, [6, 9]], [heap, [9, 10]], [counting, []], [radix, []], [bucket, []], [tree, [7]], [tim, []], [intro, []], [external, []],
]
/** Sorts that promise to keep equal numbers in their first order. */
const stable = new Set<Topic>([bubble, cocktail, insertion, merge, counting, radix, bucket, tree, tim, external])
const small = [{ w: 336, h: 165 }, { w: 421, h: 145 }] // the smallest pictures on the Compare page

for (const [topic, lines] of compares) {
  test(`${topic.slug} sorts, and never marks a number as final too early`, () => {
    const rnd = seeded(1)
    const { min, max } = topic.input
    for (let t = 0; t < 240; t++) {
      const order = (['random', 'nearly', 'reversed', 'repeats'] as Order[])[t % 4]
      const a = numbers(t < 12 ? min : pickInt(min, max, rnd), order, rnd)
      const sorted = a.slice().sort((x, y) => x - y)
      const frames = topic.run(a)
      const all = a.map((v, id) => `${id}:${v}`).join()
      let before = 0
      for (const f of frames) {
        const bars = (f.state as BarsState).bars
        assert.equal(bars.map(b => `${b.id}:${b.v}`).join(), all, 'a number is missing or changed')
        assert.equal(new Set(bars.map(b => `${b.slot},${b.lane}`)).size, a.length, 'two bars share a place')
        for (const b of bars) if (b.tone === 'done') assert.equal(b.v, sorted[b.slot])
        const made = f.counts.Comparisons ?? 0
        assert.ok(made === before || made === before + 1, 'one step made several comparisons')
        if (made > before) assert.ok(bars.some(b => b.tone === 'look' || (topic === hoare && b.tone === 'focus')), 'a comparison lights nothing up')
        before = made
      }
      const last = (frames.at(-1)!.state as BarsState).bars.slice().sort((p, q) => p.slot - q.slot)
      assert.deepEqual(last.map(b => b.v), sorted)
      assert.ok(last.every((b, slot) => b.tone === 'done' && b.slot === slot))
      if (stable.has(topic)) last.forEach((b, i) => i && assert.ok(last[i - 1].v < b.v || last[i - 1].id < b.id, 'equal numbers changed places'))
      if (lines.length) assert.equal(frames.at(-1)!.counts.Comparisons, frames.filter(f => lines.includes(f.line)).length)
      if (t < 40) checkSteps(topic, some(frames))
      if (t < 40 && topic !== external) checkSteps(topic, some(frames), small)
    }
    checkSteps(topic, topic.run(topic.start))
  })
}

test('sorting work matches the known formulas', () => {
  const up = Array.from({ length: 20 }, (_, i) => i + 1)
  const down = up.slice().reverse()
  const same = Array(15).fill(7)
  const work = (topic: Topic<number[], any>, a: number[]) => {
    const { Comparisons: c, Writes: w } = topic.run(a).at(-1)!.counts
    return [c, w]
  }
  const pairs = (n: number) => (n * (n - 1)) / 2
  assert.equal(work(quick, up)[0], pairs(20)) // sorted input is the worst case
  assert.equal(work(quick, same)[0], pairs(15)) // so are equal numbers
  assert.deepEqual(work(merge, up.slice(0, 16)), [32, 2 * 16 * 4]) // n/2 * log2(n), its best case
  assert.deepEqual(work(bubble, up), [19, 0])
  assert.deepEqual(work(bubble, down), [pairs(20), 2 * pairs(20)])
  assert.deepEqual(work(cocktail, up), [19 + 18, 0])
  assert.deepEqual(work(cocktail, down), [pairs(20), 2 * pairs(20)])
  assert.deepEqual(work(selection, up), [pairs(20), 2 * 19])
  assert.deepEqual(work(selection, down), [pairs(20), 2 * 19])
  assert.deepEqual(work(insertion, up), [19, 19])
  assert.deepEqual(work(insertion, down), [pairs(20), pairs(20) + 19])
  assert.deepEqual(work(threeWay, same), [2 * 14, 0]) // one round, two checks each
  assert.deepEqual(work(tree, up), [pairs(20), 40])
  assert.deepEqual(work(tim, up), [19, 0]) // one run, nothing to merge
  assert.deepEqual(work(tim, down), [19, 20]) // one falling run, turned round
  assert.deepEqual(work(counting, up), [0, 20])
  assert.deepEqual(counting.run(up).at(-1)!.counts['Count updates'], 20 + 19 + 20)
  assert.deepEqual(work(radix, up), [0, 2 * 2 * 20])
  assert.ok(work(intro, up)[0] < work(quick, up)[0], 'introsort should escape the worst case of quick sort')
  // 27 numbers make 7 runs, then 3, then 1. Run 7 waits out one round, and its 3 numbers are not read then.
  const disk = external.run(Array.from({ length: 27 }, (_, i) => 90 - i)).at(-1)!.counts
  assert.deepEqual(disk, { 'Disk reads': 27 + 24 + 27, 'Disk writes': 27 + 24 + 27 })
})

test('heap sort builds a heap, and introsort uses all three methods', () => {
  const rnd = seeded(6)
  for (let t = 0; t < 200; t++) {
    const frames = heap.run(numbers(pickInt(2, 31, rnd), t % 2 ? 'random' : 'repeats', rnd))
    const { bars } = frames.find(f => f.line === 3)!.state
    const at = bars.slice().sort((p, q) => p.slot - q.slot).map(b => b.v)
    at.forEach((v, i) => i && assert.ok(at[(i - 1) >> 1] >= v, 'a child is larger than its parent'))
  }
  const notes = intro.run(intro.start).map(f => f.note).join(' ')
  assert.match(notes, /Switch to heap sort/)
  assert.match(notes, /Insertion sort is fastest/)
  assert.match(notes, /Swap the pivot/)
})

test('external merge sort never holds more than 4 numbers in memory', () => {
  const rnd = seeded(7)
  for (let t = 0; t < 200; t++) for (const f of external.run(numbers(pickInt(2, 27, rnd), 'random', rnd))) {
    assert.ok(f.state.bars.filter(b => b.lane === 1).length <= 4)
  }
})

test('AVL tree keeps order and balance after every operation', () => {
  const rnd = seeded(2)
  const seen = { 21: 0, 22: 0, 24: 0, 25: 0, 13: 0, 14: 0 } as Record<number, number>
  for (let t = 0; t < 250; t++) {
    const ops: Op[] = []
    const keys = new Set<number>()
    for (let k = 0; k < 40; k++) {
      const op: Op = [(['insert', 'insert', 'delete', 'search'] as const)[pickInt(0, 3, rnd)], pickInt(1, 45, rnd)]
      if (op[0] === 'insert' && keys.size >= 31) op[0] = 'delete'
      const had = keys.has(op[1])
      ops.push(op)
      if (op[0] === 'insert') keys.add(op[1])
      if (op[0] === 'delete') keys.delete(op[1])
      if (t % 5 && k % 7 !== t % 7) continue
      const frames = avl.run({ ops })
      for (const f of frames) {
        if (f.line in seen) seen[f.line]++
        const ks = f.state.nodes.map(n => Number(n.id))
        assert.ok(ks.every((v, i) => !i || ks[i - 1] < v), 'keys are out of order')
      }
      const nodes = frames.at(-1)!.state.nodes
      assert.deepEqual(nodes.map(n => Number(n.id)), [...keys].sort((a, b) => a - b))
      const height = (id: string): number => 1 + Math.max(0, ...nodes.filter(n => n.parent === id).map(n => height(n.id)))
      for (const n of nodes) {
        const side = (left: boolean) => Math.max(0, ...nodes.filter(c => c.parent === n.id && Number(c.id) < Number(n.id) === left).map(c => height(c.id)))
        const b = side(true) - side(false)
        assert.ok(Math.abs(b) < 2, `${n.id} has balance ${b}`)
        assert.equal(Number(n.tag!.replace('−', '-')), b)
      }
      if (op[0] === 'search') assert.equal(/^Found/.test(frames.at(-1)!.note), had)
      if (keys.size <= 15) checkSteps(avl, frames)
      else checkSteps(avl, some(frames), [{ w: 860, h: 440 }])
    }
  }
  for (const [line, times] of Object.entries(seen)) assert.ok(times > 10, `case on line ${line} was hardly tested`)
  checkSteps(avl, avl.run(avl.start))
  checkSteps(avl, avl.run({ ops: [] }))
})

test('Dijkstra finds the same distances as Bellman-Ford', () => {
  const rnd = seeded(3)
  let skips = 0
  for (let t = 0; t < 400; t++) {
    const g = graph(pickInt(2, 14, rnd), rnd)
    g.start = g.nodes[pickInt(0, g.nodes.length - 1, rnd)].id
    if (t % 10 === 0) g.edges = g.edges.filter(e => !e.includes(g.nodes.at(-1)!.id)) // cut one node off
    const want = new Map(g.nodes.map(n => [n.id, n.id === g.start ? 0 : Infinity]))
    for (const _ of g.nodes) for (const [a, b, w] of g.edges) {
      want.set(b, Math.min(want.get(b)!, want.get(a)! + w))
      want.set(a, Math.min(want.get(a)!, want.get(b)! + w))
    }
    const frames = dijkstra.run(g)
    skips += frames.filter(f => f.line === 6).length
    const show = (d: number) => (d === Infinity ? '∞' : String(d))
    for (const f of frames) for (const n of f.state.nodes) if (n.tone === 'done') assert.equal(n.dist, show(want.get(n.id)!), 'finished too early')
    const end = frames.at(-1)!.state
    for (const n of end.nodes) assert.equal(n.dist, show(want.get(n.id)!))
    assert.equal(end.edges.filter(e => e.tone === 'done').length, [...want.values()].filter(d => d < Infinity).length - 1)
    checkSteps(dijkstra, some(frames), g.nodes.length <= 9 ? undefined : [{ w: 860, h: 440 }])
  }
  assert.ok(skips > 20, 'old heap entries were hardly tested')
  checkSteps(dijkstra, dijkstra.run(dijkstra.start))
})

test('longest common subsequence matches trying every subsequence', () => {
  const rnd = seeded(4)
  const isIn = (s: string, w: string) => { let k = 0; for (const c of w) if (c === s[k]) k++; return k === s.length }
  for (let t = 0; t < 300; t++) {
    const word = (n: number) => Array.from({ length: n }, () => 'ABCD'[pickInt(0, 3, rnd)]).join('')
    const x = word(pickInt(1, 9, rnd))
    const y = word(pickInt(1, 12, rnd))
    let best = 0
    for (let mask = 0; mask < 1 << x.length; mask++) {
      const s = [...x].filter((_, i) => mask & (1 << i)).join('')
      if (s.length > best && isIn(s, y)) best = s.length
    }
    const frames = lcs.run({ x, y })
    const { kept, cells } = frames.at(-1)!.state
    assert.equal(kept.length, best)
    assert.equal(cells[x.length][y.length].v, best)
    assert.ok(isIn(kept, x) && isIn(kept, y))
    assert.equal(frames.at(-1)!.counts['Cells filled'], (x.length + 1) * (y.length + 1))
    if (t < 60) checkSteps(lcs, some(frames))
  }
  checkSteps(lcs, lcs.run(lcs.start))
  checkSteps(lcs, lcs.run({ x: 'A', y: 'B' }))
})

test('K-D tree finds the same nearest point as checking every point', () => {
  const rnd = seeded(5)
  let skipped = 0
  for (let t = 0; t < 500; t++) {
    const dims = t % 2 ? 2 : 3
    const n = pickInt(1, 24, rnd)
    // Half the runs use few distinct values, so many points share a coordinate.
    const pts = t % 4 < 2 ? points(n, dims, rnd) : Array.from({ length: n }, () => Array.from({ length: dims }, () => 20 * pickInt(0, 5, rnd)))
    const query = Array.from({ length: dims }, () => pickInt(0, 100, rnd))
    const far = (p: number[]) => Math.hypot(...p.map((v, k) => v - query[k]))
    const frames = kd.run({ points: pts, dims, query })
    const end = frames.at(-1)!
    skipped += end.counts['Parts skipped']
    assert.ok(Math.abs(end.state.best - Math.min(...pts.map(far))) < 1e-9)
    const built = kd.run({ points: pts, dims, query: null })
    const { nodes } = built.at(-1)!.state
    assert.equal(new Set(nodes.map(d => d.i)).size, n)
    assert.equal(Math.max(...nodes.map(d => d.depth)) + 1, Math.floor(Math.log2(n)) + 1, 'the tree is taller than it needs to be')
    for (const d of nodes) assert.ok(pts[d.i].every((v, k) => v >= d.low[k] && v <= d.high[k]), 'a point is outside its part')
    checkSteps(kd, [...some(frames), ...some(built)], n <= 14 ? undefined : [{ w: 860, h: 440 }])
  }
  assert.ok(skipped > 200)
  checkSteps(kd, kd.run(kd.start))
})
