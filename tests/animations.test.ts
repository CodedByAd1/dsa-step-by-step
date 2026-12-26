// Runs every animation on many random inputs and checks it against a separate, simpler method.
import test from 'node:test'
import assert from 'node:assert/strict'
import { graph, numbers, points, pickInt, type Order, type Rnd } from '../src/engine/random.ts'
import type { Frame, Topic } from '../src/engine/types.ts'
import type { BarsState } from '../src/engine/bars.ts'
import quick from '../src/topics/quick-sort-lomuto-partition/algo.ts'
import merge from '../src/topics/merge-sort/algo.ts'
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

for (const [topic, line] of [[quick, 10], [merge, 11]] as const) {
  test(`${topic.slug} sorts, and never marks a number as final too early`, () => {
    const rnd = seeded(1)
    for (let t = 0; t < 400; t++) {
      const order = (['random', 'nearly', 'reversed', 'repeats'] as Order[])[t % 4]
      const a = numbers(pickInt(2, 40, rnd), order, rnd)
      const sorted = a.slice().sort((x, y) => x - y)
      const frames = topic.run(a)
      for (const f of frames) {
        const bars = (f.state as BarsState).bars
        assert.equal(new Set(bars.map(b => `${b.slot},${b.lane}`)).size, a.length, 'two bars share a place')
        for (const b of bars) if (b.tone === 'done') assert.equal(b.v, sorted[b.slot])
      }
      const last = (frames.at(-1)!.state as BarsState).bars.slice().sort((p, q) => p.slot - q.slot)
      assert.deepEqual(last.map(b => b.v), sorted)
      assert.ok(last.every(b => b.tone === 'done'))
      assert.equal(frames.at(-1)!.counts.Comparisons, frames.filter(f => f.line === line).length)
      if (t < 40) checkSteps(topic, some(frames))
    }
    checkSteps(topic, topic.run(topic.start))
  })
}

test('comparison counts match the known formulas', () => {
  const up = Array.from({ length: 20 }, (_, i) => i + 1)
  assert.equal(quick.run(up).at(-1)!.counts.Comparisons, (20 * 19) / 2) // sorted input is the worst case
  assert.equal(quick.run(Array(15).fill(7)).at(-1)!.counts.Comparisons, (15 * 14) / 2) // so are equal numbers
  assert.equal(merge.run(up.slice(0, 16)).at(-1)!.counts.Comparisons, 32) // n/2 * log2(n), its best case
  assert.equal(merge.run(up.slice(0, 16)).at(-1)!.counts.Writes, 2 * 16 * 4)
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
