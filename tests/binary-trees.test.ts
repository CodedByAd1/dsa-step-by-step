// Runs the binary search trees on many random operations, and checks them against a plain set and against their own rules.
import assert from 'node:assert/strict'
import type { TreeDot } from '../src/engine/tree.ts'
import { follow } from './follow.ts'
import binary from '../src/topics/binary-search-tree/algo.ts'
import avl from '../src/topics/avl-tree/algo.ts'
import redBlack from '../src/topics/red-black-tree/algo.ts'
import splay from '../src/topics/splay-tree/algo.ts'
import treap from '../src/topics/treap/algo.ts'
import scapegoat, { limit } from '../src/topics/scapegoat-tree/algo.ts'

/** Checks that a binary search tree is linked in sorted order, and gives its nodes from the root down. */
function linked(state: { nodes: TreeDot[] }, why: unknown) {
  const { nodes } = state
  const by = new Map(nodes.map(n => [n.id, n]))
  assert.equal(nodes.filter(n => !n.parent).length, nodes.length ? 1 : 0, `${why}: not one root`)
  const sides = new Set<string>()
  for (const n of nodes) {
    if (!n.parent) continue
    assert.equal(n.depth, by.get(n.parent)!.depth + 1)
    const side = `${n.parent}${Number(n.id) < Number(n.parent) ? 'L' : 'R'}`
    assert.ok(!sides.has(side), `${why}: two children on one side`)
    sides.add(side)
    // Every node above must send a search this way.
    for (let below = n, at = by.get(n.parent); at; below = at, at = by.get(at.parent!)) assert.equal(Number(n.id) < Number(at.id), Number(below.id) < Number(at.id), `${why}: ${n.id} is on the wrong side of ${at.id}`)
  }
  const kid = (n: TreeDot, left: boolean) => nodes.find(k => k.parent === n.id && Number(k.id) < Number(n.id) === left)
  const height = (n?: TreeDot): number => (n ? 1 + Math.max(height(kid(n, true)), height(kid(n, false))) : 0)
  return { root: nodes.find(n => !n.parent), kid, height, by }
}
const ids = (s: { nodes: TreeDot[] }) => s.nodes.map(n => Number(n.id))

follow(binary, (s, _, op) => { linked(s, op) }, ids)
follow(avl, (s, _, op) => {
  const { kid, height } = linked(s, op)
  for (const n of s.nodes) {
    const balance = height(kid(n, true)) - height(kid(n, false))
    assert.ok(Math.abs(balance) < 2, `${op}: ${n.id} has balance ${balance}`)
    assert.equal(Number(n.tag.replace('−', '-')), balance)
  }
}, ids)
follow(redBlack, (s, _, op) => {
  const { root, kid } = linked(s, op)
  if (root) assert.equal(root.tone, 'black')
  const blacks = (n?: TreeDot): number => {
    if (!n) return 0
    const [a, b] = [kid(n, true), kid(n, false)]
    if (n.tone === 'red') assert.ok(a?.tone !== 'red' && b?.tone !== 'red', `${op}: two red nodes in a row at ${n.id}`)
    assert.equal(blacks(a), blacks(b), `${op}: ${n.id} has more black nodes on one side`)
    return blacks(a) + Number(n.tone === 'black')
  }
  blacks(root)
}, ids)
follow(splay, (s, _, [op, key], had) => {
  const { root } = linked(s, op)
  if (op === 'insert' || (op === 'search' && had)) assert.equal(root!.id, String(key), 'the key that was used is not at the root')
}, ids)
follow(treap, (s, _, op) => {
  const { by } = linked(s, op)
  for (const n of s.nodes) if (n.parent) assert.ok(Number(by.get(n.parent)!.tag) >= Number(n.tag), `${op}: ${n.id} has a higher priority than its parent`)
}, ids)
follow(scapegoat, (s, keys, op, _, ops) => {
  linked(s, op)
  // The largest size since the last time the whole tree was rebuilt.
  let most = 0
  const have = new Set<number>()
  for (const [name, key] of ops) {
    if (name === 'insert') most = Math.max(most, have.add(key!).size)
    if (name === 'delete' && have.delete(key!) && have.size < (2 / 3) * most) most = have.size
  }
  for (const n of s.nodes) assert.ok(n.depth <= limit(Math.max(most, 1)) + 1, `${op}: ${n.id} is ${n.depth} deep with ${keys.size} keys`)
}, ids)
