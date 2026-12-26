import type { Box, Op, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'
import { clamp, plural, recorder } from '../../engine/record.ts'

export type TreeOp = ['insert' | 'delete' | 'search', number]
/** The tree is rebuilt from every operation so far. Only the last one is animated. */
export interface TreeInput { ops: TreeOp[] }
interface Node { key: number; left: Node | null; right: Node | null; h: number }
interface State { nodes: TreeDot[]; hand: { key: number; at: string | null; side: -1 | 1; isNew: boolean } | null }

const height = (n: Node | null) => (n ? n.h : 0)
const balance = (n: Node) => height(n.left) - height(n.right)
const update = (n: Node) => { n.h = 1 + Math.max(height(n.left), height(n.right)) }
const signed = (b: number) => (b > 0 ? `+${b}` : String(b).replace('-', '−'))
const levels = (n: number) => (n ? plural(n, 'level') : 'empty')

function run({ ops }: TreeInput) {
  let root: Node | null = null
  let quiet = true
  let tones = new Map<number, Tone>()
  let edges = new Set<number>()
  let hand: State['hand'] = null

  const rec = recorder(['Comparisons', 'Rotations'], (): State => {
    const nodes: TreeDot[] = []
    const visit = (n: Node | null, depth: number, parent?: string) => {
      if (!n) return
      visit(n.left, depth + 1, String(n.key))
      nodes.push({
        id: String(n.key), text: String(n.key), tag: signed(balance(n)), order: nodes.length, depth, parent,
        tone: tones.get(n.key) ?? 'idle', edge: edges.has(n.key) ? 'focus' : undefined,
      })
      visit(n.right, depth + 1, String(n.key))
    }
    visit(root, 0)
    return { nodes, hand: hand && { ...hand } }
  })
  const say = (line: number, note: string) => { if (!quiet) rec.step(line, note) }
  const count = (name: string) => { if (!quiet) rec.counts[name]++ }

  function replace(parent: Node | undefined, old: Node, next: Node | null) {
    if (!parent) root = next
    else if (parent.left === old) parent.left = next
    else parent.right = next
  }
  function rotateRight(y: Node) {
    const x = y.left!
    y.left = x.right
    x.right = y
    update(y)
    update(x)
    count('Rotations')
    return x
  }
  function rotateLeft(x: Node) {
    const y = x.right!
    x.right = y.left
    y.left = x
    update(x)
    update(y)
    count('Rotations')
    return y
  }

  /** Walks down towards key. The last node on the path is the match, or the parent of the empty place. */
  function walk(key: number, line: number, isNew: boolean) {
    const path: Node[] = []
    let node = root
    while (node) {
      path.push(node)
      tones = new Map([[node.key, 'look']])
      if (path.length > 1) edges.add(node.key)
      hand = { key, at: String(node.key), side: key < node.key ? -1 : 1, isNew }
      count('Comparisons')
      if (key === node.key) return { path, found: true }
      say(line, `${key} is ${key < node.key ? 'smaller' : 'larger'} than ${node.key}, so go ${key < node.key ? 'left' : 'right'}.`)
      node = key < node.key ? node.left : node.right
    }
    return { path, found: false }
  }

  function rebalance(path: Node[]) {
    for (let i = path.length - 1; i >= 0; i--) {
      const node = path[i]
      const parent = path[i - 1]
      update(node)
      const b = balance(node)
      tones = new Map([[node.key, 'look']])
      const sides = `Left side of ${node.key}: ${levels(height(node.left))}. Right side: ${levels(height(node.right))}.`
      if (Math.abs(b) < 2) {
        say(19, `${sides} The balance is ${signed(b)}, which is fine.`)
        continue
      }
      const leftHeavy = b > 1
      const child = (leftHeavy ? node.left : node.right)!
      const double = leftHeavy ? balance(child) < 0 : balance(child) > 0
      tones = new Map([[node.key, 'move'], [child.key, 'focus']])
      say(leftHeavy ? 20 : 23, `${sides} The balance is ${signed(b)}, so ${node.key} leans too far ${leftHeavy ? 'left' : 'right'} and needs ${double ? 'two rotations' : 'one rotation'}.`)
      if (double) {
        const top = leftHeavy ? rotateLeft(child) : rotateRight(child)
        replace(node, child, top)
        tones = new Map([[node.key, 'move'], [child.key, 'focus'], [top.key, 'focus']])
        say(leftHeavy ? 21 : 24, `${child.key} leans the other way, so first rotate ${child.key} ${leftHeavy ? 'left' : 'right'}. ${top.key} moves up.`)
      }
      const top = leftHeavy ? rotateRight(node) : rotateLeft(node)
      replace(parent, node, top)
      tones = new Map([[node.key, 'move'], [top.key, 'done']])
      say(leftHeavy ? 22 : 25, `Rotate ${node.key} ${leftHeavy ? 'right' : 'left'}. ${top.key} moves up and ${node.key} moves down, so this part is balanced again.`)
    }
  }

  function insert(key: number) {
    let match = root
    while (match && match.key !== key) match = key < match.key ? match.left : match.right
    const { path, found } = walk(key, 6, !match)
    if (found) {
      hand = null
      say(6, `${key} is already in the tree, so nothing changes.`)
      return
    }
    const node: Node = { key, left: null, right: null, h: 1 }
    const parent = path.at(-1)
    if (!parent) root = node
    else if (key < parent.key) parent.left = node
    else parent.right = node
    hand = null
    tones = new Map([[key, 'move']])
    edges.add(key)
    say(7, parent ? `The ${key < parent.key ? 'left' : 'right'} side of ${parent.key} is empty, so ${key} goes there.` : `The tree is empty, so ${key} becomes the root.`)
    edges.clear()
    rebalance(path)
    tones = new Map([[key, 'done']])
    say(5, `${key} is in the tree, and every node is balanced.`)
  }

  function remove(key: number) {
    const { path, found } = walk(key, 11, false)
    hand = null
    if (!found) {
      tones.clear()
      say(11, `${key} is not in the tree, so there is nothing to delete.`)
      return
    }
    const node = path.at(-1)!
    tones = new Map([[key, 'move']])
    say(11, `Found ${key}. It has ${plural(Number(!!node.left) + Number(!!node.right), 'child').replace('childs', 'children')}.`)
    edges.clear()
    if (node.left && node.right) {
      let next = node.right
      path.push(next)
      while (next.left) path.push((next = next.left))
      path.pop()
      tones.set(next.key, 'focus')
      say(13, `The next larger key is ${next.key}: go right once, then left as far as possible.`)
      replace(path.at(-1), next, next.right)
      node.key = next.key
      tones = new Map([[node.key, 'done']])
      say(13, `${node.key} takes the place of ${key}, so the tree stays in sorted order.`)
    } else {
      path.pop()
      const child = node.left ?? node.right
      replace(path.at(-1), node, child)
      tones = child ? new Map([[child.key, 'done']]) : new Map()
      say(14, child ? `${child.key} moves up into the place of ${key}.` : `${key} has no children, so just remove it.`)
    }
    rebalance(path)
    tones.clear()
    say(10, root ? `${key} is gone, and every node is balanced.` : `${key} is gone. The tree is empty now.`)
  }

  function search(key: number) {
    const { path, found } = walk(key, 3, false)
    hand = null
    tones = found ? new Map([[key, 'done']]) : new Map()
    say(found ? 2 : 3, !path.length ? 'The tree is empty.' : found
      ? `Found ${key} after ${plural(path.length, 'comparison')}.`
      : `There is nowhere left to go, so ${key} is not in the tree. That took ${plural(path.length, 'comparison')}.`)
  }

  const apply = { insert, delete: remove, search }
  ops.forEach(([op, key], i) => {
    quiet = i < ops.length - 1
    tones = new Map()
    edges = new Set()
    hand = null
    if (!quiet) say({ search: 0, insert: 5, delete: 10 }[op], `${{ search: 'Search for', insert: 'Insert', delete: 'Delete' }[op]} ${key}. ${root ? 'Start at the root.' : ''}`.trim())
    apply[op](key)
  })
  if (!ops.length) rec.step(5, 'The tree is empty. Insert a key to begin.')
  return rec.frames
}

/** A key that is already there takes no room. */
function full(ops: TreeInput['ops'], key: number, max: number) {
  const keys = new Set<number>()
  for (const [op, k] of ops) op === 'insert' ? keys.add(k) : op === 'delete' && keys.delete(k)
  return keys.size >= max && !keys.has(key)
}

function draw(s: State, box: Box): Shape[] {
  const out = drawTree(s.nodes, { x: 14, y: 26, w: box.w - 40, h: box.h - 34 })
  if (s.hand) {
    const { key, at, side, isNew } = s.hand
    const node = at && out.find(o => o.id === `n:${at}`)
    const r = (node && node.r) || 18
    // A new key keeps one id from the first comparison on, so it glides down and into its place.
    out.push({
      id: isNew ? `n:${key}` : 'hand', kind: 'dot', r, tone: 'move', text: String(key), size: Math.max(9, r * 0.85),
      x: node ? clamp(node.x + side * r * 2.1, r + 2, box.w - r - 2) : box.w / 2, y: node ? node.y - r * 0.9 : 24,
    })
  }
  return out
}

const topic: Topic<TreeInput, State> = {
  slug: 'avl-tree',
  title: 'AVL tree',
  input: { kind: 'ops', min: 1, max: 31, phoneMax: 15 },
  ops: {
    word: 'tree',
    actions: [{ op: 'insert', label: 'Insert', takes: 'key', adds: true }, { op: 'delete', label: 'Delete', takes: 'key' }, { op: 'search', label: 'Search', takes: 'key', looks: true }],
    full: full as (ops: Op[], key: number, max: number) => boolean,
  },
  start: { ops: [50, 25, 75, 15, 35, 60, 90, 30, 40].map((k): TreeOp => ['insert', k]).concat([['insert', 45]]) },
  legend: [['look', 'Being checked'], ['move', 'New, or out of balance'], ['focus', 'Taking part in the change'], ['done', 'Result']],
  pseudo: [
    'search(key)',
    '  start at the root',
    '  while the node is not key',
    '    go left if key is smaller, else right',
    '',
    'insert(key)',
    '  search for key, stop at an empty place',
    '  put the new node there',
    '  rebalance each node on the way back up',
    '',
    'delete(key)',
    '  search for key',
    '  if it has two children',
    '    the next larger key takes its place',
    '  else its only child takes its place',
    '  rebalance each node on the way back up',
    '',
    'rebalance(node)',
    '  update the height of node',
    '  balance = height(left) - height(right)',
    '  if balance > 1',
    '    if left leans right, rotateLeft(left)',
    '    rotateRight(node)',
    '  if balance < -1',
    '    if right leans left, rotateRight(right)',
    '    rotateLeft(node)',
  ],
  run,
  draw,
}
export default topic
