// Runs the trees with several keys in a node, and the skip list, on many random operations.
import assert from 'node:assert/strict'
import type { KeyState } from '../src/engine/keytree.ts'
import type { Op } from '../src/engine/types.ts'
import { follow } from './follow.ts'
import multiWay from '../src/topics/multi-way-search-tree/algo.ts'
import twoThreeFour from '../src/topics/2-3-4-tree/algo.ts'
import bTree from '../src/topics/b-tree/algo.ts'
import bPlus from '../src/topics/b-plus-tree/algo.ts'
import skipList, { heightOf } from '../src/topics/skip-list/algo.ts'

/** Checks nodes with several keys: sorted, inside the limits, and every key between its neighbours above. */
function packed(low: number, high: number, level = true, leaf = low) {
  return (s: KeyState, _: unknown, op: Op) => {
    const by = new Map(s.blocks.map(b => [b.id, b]))
    const below = new Set(s.blocks.flatMap(b => b.kids.map(k => k.to)))
    const roots = s.blocks.filter(b => !below.has(b.id))
    assert.equal(roots.length, s.blocks.length ? 1 : 0)
    const leaves = new Set<number>()
    const visit = (id: string, from: number, to: number) => {
      const { keys, kids, depth } = by.get(id)!
      const k = keys.map(x => Number(x.text))
      assert.ok(k.length <= high && k.length >= (roots[0].id === id ? 1 : kids.length ? low : leaf), `${op}: a node has ${k.length} keys`)
      k.forEach((x, i) => assert.ok(x >= from && x < to && (!i || k[i - 1] < x), `${op}: ${x} is in the wrong place`))
      if (level && kids.length) assert.equal(kids.length, k.length + 1, `${op}: a link is missing`)
      if (!kids.length) leaves.add(depth)
      for (const { to: kid, gap } of kids) visit(kid, k[gap - 1] ?? from, k[gap] ?? to)
    }
    if (roots.length) visit(roots[0].id, -Infinity, Infinity)
    if (level) assert.ok(leaves.size < 2, `${op}: the leaves are on different levels`)
  }
}
const inBlocks = (s: KeyState) => s.blocks.filter(b => !s.chain || !b.kids.length).flatMap(b => b.keys.map(k => Number(k.text))).sort((a, b) => a - b)
follow(multiWay, packed(1, 3, false), inBlocks)
follow(twoThreeFour, packed(1, 3), inBlocks)
for (const degree of [3, 4, 5, 6]) {
  // Every node must be at least half full: half of its links, or half of the keys in a leaf of a B+ tree.
  const low = Math.ceil(degree / 2) - 1
  follow(bTree, packed(low, degree - 1), inBlocks, degree)
  follow(bPlus, packed(low, degree - 1, true, Math.floor(degree / 2)), inBlocks, degree)
}

follow(skipList, (s, _, op) => {
  for (const { key, height } of s.towers) assert.equal(height, heightOf(key))
  // On each level, the links lead through every key that is high enough, in sorted order.
  for (let level = 0; level < 4; level++) {
    const on = s.links.filter((l: any) => l.level === level).map((l: any) => [l.from, l.to])
    const want = [0, ...s.towers.filter((t: any) => t.height > level).map((t: any) => t.key)]
    assert.deepEqual(on, want.map((k, i) => [k, want[i + 1] ?? null]), `${op}: level ${level + 1}`)
  }
}, s => s.towers.map((t: any) => t.key))
