import type { Action, Box, Op, Shape, Tone } from './types.ts'
import { clamp, plural, replay } from './record.ts'
import { drawTree, type TreeDot } from './tree.ts'

export interface Node {
  key: number
  left: Node | null
  right: Node | null
  up: Node | null
  /** Used by the AVL tree. */
  height: number
  /** Used by the red-black tree. */
  red: boolean
}
export interface TreeState {
  nodes: TreeDot[]
  /** The key on its way down, and the node it stands beside. */
  hand: { key: number; at: string; side: -1 | 1; isNew: boolean; tone: Tone } | null
}

/** What every structure for searching sorted keys offers, so that they can be compared. */
export const treeActions: Action[] = [
  { op: 'insert', label: 'Insert', takes: 'key', adds: true },
  { op: 'delete', label: 'Delete', takes: 'key' },
  { op: 'search', label: 'Search', takes: 'key', looks: true },
]
/** A key that is already there takes no room. */
export function full(ops: Op<any>[], key: any, max: number) {
  const keys = new Set()
  for (const [op, k] of ops) op === 'insert' ? keys.add(k) : op === 'delete' && keys.delete(k)
  return keys.size >= max && !keys.has(key)
}
export const treeOps = { word: 'tree', actions: treeActions, full }
export const treeInput = { kind: 'ops' as const, min: 1, max: 31, phoneMax: 15, pairMax: 20 }
export const inserts = (...keys: number[]) => keys.map((k): Op => ['insert', k])

/** Is this node a left or a right child? */
export const sideOf = (n: Node) => (n.up!.left === n ? 'left' : 'right')
const letter = (n: Node) => (n.up!.left === n ? 'L' : 'R')
export const sideL = (n: Node) => `${sideOf(n)} (${letter(n)})`

export const size = (n: Node | null): number => (n ? size(n.left) + 1 + size(n.right) : 0)
export const lowest = (n: Node): Node => (n.left ? lowest(n.left) : n)
export const listed = (keys: number[]) => (keys.length > 9 ? `${keys.slice(0, 7).join(', ')} and ${keys.length - 7} more` : keys.join(', '))

/** What all binary search trees have in common. `show` adds what one kind of tree writes on its nodes. */
export function searchTree(names: string[], show: (n: Node, tone: Tone | undefined) => Partial<TreeDot> = () => ({})) {
  let counts: Record<string, number> = {}
  const t = {
    root: null as Node | null,
    /** A second tree on the right, while two trees are being joined. */
    apart: null as Node | null,
    tones: new Map<number, Tone>(),
    /** Links that were followed, by the key below them. */
    edges: new Set<number>(),
    /** Links that show whether they go left or right, by the key below them. */
    sides: new Set<number>(),
    hand: null as TreeState['hand'],
    size: () => size(t.root),
    count(name: string, by = 1) { counts[name] += by },
    paint(...tones: [Node | number | null | undefined, Tone][]) {
      t.tones = new Map(tones.flatMap(([n, tone]) => (n ? [[typeof n === 'number' ? n : n.key, tone] as const] : [])))
      t.sides.clear()
    },
    /** Puts L or R on the links above these nodes, and returns the letters. Call it after paint. */
    letters(...below: Node[]) {
      t.sides = new Set(below.map(n => n.key))
      return below.map(letter).join('')
    },
    say, play, walk, put, swap, lift, cut,
  }
  const rec = replay(() => counts, (): TreeState => {
    const nodes: TreeDot[] = []
    const visit = (n: Node | null, depth: number) => {
      if (!n) return
      visit(n.left, depth + 1)
      const tone = t.tones.get(n.key)
      const side = t.sides.has(n.key) && n.up ? letter(n) : undefined
      nodes.push({ id: String(n.key), text: String(n.key), order: nodes.length, depth, parent: n.up ? String(n.up.key) : undefined, tone: tone ?? 'idle', edge: side || t.edges.has(n.key) ? 'focus' : undefined, side, ...show(n, tone) })
      visit(n.right, depth + 1)
    }
    visit(t.root, 0)
    visit(t.apart, 0)
    return { nodes, hand: t.hand && { ...t.hand } }
  })
  function say(line: number, note: string) { rec.say(line, note) }

  function play(ops: Op[], actions: Record<string, (key: number) => void>) {
    counts = Object.fromEntries(names.map(n => [n, 0]))
    if (!ops.length) say(0, 'The tree is empty. Insert a key to begin.')
    const verbs: Record<string, string> = { insert: 'Insert', delete: 'Delete', search: 'Search for' }
    return rec.run(ops, Object.fromEntries(Object.entries(actions).map(([op, act]) => [op, (key: number) => {
      say(0, `${verbs[op]} ${key}. ${t.root ? 'Start at the root.' : ''}`.trim())
      act(key)
    }])), () => {
      for (const n of names) counts[n] = 0
      t.tones.clear()
      t.edges.clear()
      t.sides.clear()
      t.hand = null
    })
  }

  /** Walks down towards key. `last` is the match, or the parent of the empty place. */
  function walk(key: number, line: number, isNew = false, tone: Tone = 'move') {
    let last: Node | null = null
    let seen = 0
    let node = t.root
    while (node && node.key !== key) node = key < node.key ? node.left : node.right
    const fresh = isNew && !node
    for (node = t.root; node; node = key < node.key ? node.left : node.right) {
      if (last) t.edges.add(node.key)
      last = node
      seen++
      t.paint([node, 'look'])
      t.hand = { key, at: String(node.key), side: key < node.key ? -1 : 1, isNew: fresh, tone }
      t.count('Comparisons')
      if (key === node.key) break
      const side = key < node.key ? 'smaller' : 'larger'
      say(line, `${key} is ${side} than ${node.key}, so go ${side === 'smaller' ? 'left' : 'right'}.`)
    }
    t.hand = null
    return { last, found: last?.key === key, seen }
  }

  /** Hangs a new node in the empty place below its parent. */
  function put(key: number, parent: Node | null) {
    const node: Node = { key, left: null, right: null, up: parent, height: 1, red: true }
    if (!parent) t.root = node
    else parent[key < parent.key ? 'left' : 'right'] = node
    t.edges.add(key)
    t.paint([node, 'move'])
    return node
  }

  /** Puts another node, or nothing, in the place of a node. */
  function swap(old: Node, next: Node | null) {
    if (next) next.up = old.up
    if (!old.up) t.root = next
    else old.up[old.up.left === old ? 'left' : 'right'] = next
  }

  /** One rotation: a node changes places with its parent, and the order of the keys stays the same. */
  function lift(node: Node) {
    const parent = node.up!
    const [side, other] = parent.left === node ? (['left', 'right'] as const) : (['right', 'left'] as const)
    const inner = node[other]
    swap(parent, node)
    parent[side] = inner
    if (inner) inner.up = parent
    node[other] = parent
    parent.up = node
    t.count('Rotations')
  }

  /** Takes a node out in the usual way, and says where the tree lost a node. */
  function cut(node: Node, found: number, two: number, one: number) {
    const key = node.key
    const kids = Number(!!node.left) + Number(!!node.right)
    t.paint([node, 'move'])
    t.edges.clear()
    say(found, `Found ${key}. It has ${kids === 1 ? '1 child' : `${kids || 'no'} children`}.`)
    if (node.left && node.right) {
      const next = lowest(node.right)
      t.paint([node, 'move'], [next, 'focus'])
      say(two, `The next larger key is ${next.key}: go right once, then left as far as possible.`)
      const at = { from: next.up === node ? node : next.up, left: next.up !== node, child: next.right, red: next.red }
      swap(next, next.right)
      node.key = next.key
      t.paint([node, 'done'])
      say(two, `${node.key} takes the place of ${key}, so the tree stays in sorted order.`)
      return at
    }
    const child = node.left ?? node.right
    const at = { from: node.up, left: node.up?.left === node, child, red: node.red }
    swap(node, child)
    t.paint([child, 'done'])
    say(one, child ? `${child.key} moves up into the place of ${key}.` : `${key} has no children, so just remove it.`)
    return at
  }
  return t
}
export type SearchTree = ReturnType<typeof searchTree>

export const missing = (key: number) => `${key} is not in the tree, so there is nothing to delete.`

/** Searching is the same in every binary search tree. */
export const searchCode = ['search(key)', '  node = root', '  while node != null', '    if key = node.key, return node', '    go left if key is smaller, else right', '  return not found']
export const search = (t: SearchTree) => (key: number) => {
  const { found, seen } = t.walk(key, 4)
  t.paint([found ? key : null, 'done'])
  t.say(found ? 3 : 5, !seen ? `The tree is empty, so ${key} is not in it.` : found
    ? `Found ${key} after ${plural(seen, 'comparison')}.`
    : `There is nowhere left to go, so ${key} is not in the tree. That took ${plural(seen, 'comparison')}.`)
}

/** `tag` leaves room for a small label under each node. */
export function drawSearchTree(s: TreeState, box: Box, tag = true): Shape[] {
  const out = drawTree(s.nodes, { x: 14, y: 8, w: box.w - 28, h: box.h - (tag ? 12 : -2) })
  if (s.hand) {
    const { key, at, side, isNew, tone } = s.hand
    const node = out.find(o => o.id === `n:${at}`)!
    const r = node.r!
    // A new key keeps one id from the first comparison on, so it glides down and into its place.
    out.push({ id: isNew ? `n:${key}` : 'hand', kind: 'dot', r, tone, text: String(key), size: Math.max(9, r * 0.85), x: clamp(node.x + side * r * 2.1, r + 2, box.w - r - 2), y: node.y - r * 0.9 })
  }
  return out
}
