import type { Box, Op, Shape, Tone } from './types.ts'
import { clamp, plural, replay } from './record.ts'

/** A node with several keys. A leaf of a B-tree has no `kids`. Elsewhere there is one more link than keys, and some are null. */
export interface KeyNode { id: number; keys: number[]; kids: (KeyNode | null)[] }

interface Block {
  id: string
  depth: number
  keys: { id: string; text: string; tone: Tone }[]
  /** Colour of the line around the node. */
  tone?: Tone
  /** Links to the nodes below, by the gap between the keys where they start. */
  kids: { to: string; gap: number; tone?: Tone }[]
}
export interface KeyState {
  blocks: Block[]
  /** The leaves form a linked list. */
  chain: boolean
  /** The key on its way down, and the gap it points into. */
  hand: { id: string; key: number; at: string; gap: number } | null
}

/** `copies` is for the B+ tree, where every key is in a leaf and the keys above are only guides. */
export function keyTree(copies = false) {
  const counts = { Comparisons: 0, 'Nodes visited': 0 }
  let ids = 0
  const t = {
    root: null as KeyNode | null,
    /** Colours of single keys. */
    tones: new Map<string, Tone>(),
    /** Colours of whole nodes. */
    marks: new Map<KeyNode, Tone>(),
    edges: new Set<KeyNode>(),
    hand: null as KeyState['hand'],
    say, play, look, walk, above, split, borrow, merge, names,
    make: (keys: number[], kids: KeyNode['kids'] = []): KeyNode => ({ id: ids++, keys, kids }),
    /** Colours some keys of a node, and the node itself. Everything else becomes plain. */
    paint(...parts: [node: KeyNode | null | undefined, tone: Tone, ...keys: number[]][]) {
      t.tones.clear()
      t.marks.clear()
      for (const [node, tone, ...keys] of parts) if (node) {
        t.marks.set(node, tone)
        for (const k of keys) t.tones.set(name(node, k), tone)
      }
    },
  }
  const name = (n: KeyNode, key: number) => (copies && n.kids.length ? `s:${key}` : `k:${key}`)
  const rec = replay(() => counts, (): KeyState => {
    const blocks: Block[] = []
    const visit = (n: KeyNode, depth: number) => {
      blocks.push({
        id: String(n.id), depth, tone: t.marks.get(n),
        keys: n.keys.map(k => ({ id: name(n, k), text: String(k), tone: t.tones.get(name(n, k)) ?? (copies && n.kids.length ? 'sheet' : 'idle') })),
        kids: n.kids.flatMap((k, gap) => (k ? [{ to: String(k.id), gap, tone: t.edges.has(k) ? 'focus' as const : undefined }] : [])),
      })
      for (const k of n.kids) if (k) visit(k, depth + 1)
    }
    if (t.root) visit(t.root, 0)
    return { blocks, chain: copies, hand: t.hand && { ...t.hand } }
  })
  function say(line: number, note: string) { rec.say(line, note) }

  function play(ops: Op[], actions: Record<string, (key: number) => void>) {
    if (!ops.length) say(0, 'The tree is empty. Insert a key to begin.')
    const verbs: Record<string, string> = { insert: 'Insert', delete: 'Delete', search: 'Search for', from: 'List the keys from' }
    return rec.run(ops, Object.fromEntries(Object.entries(actions).map(([op, act]) => [op, (key: number) => {
      say(0, `${verbs[op]} ${key}. ${t.root ? 'Start at the root.' : ''}`.trim())
      act(key)
    }])), () => {
      counts.Comparisons = counts['Nodes visited'] = 0
      t.paint()
      t.edges.clear()
      t.hand = null
    })
  }

  /** Reads one node: finds the gap where key belongs, and whether key is there. */
  function look(node: KeyNode, key: number, isNew = false) {
    const guide = copies && node.kids.length > 0
    let at = 0
    while (at < node.keys.length && (guide ? key >= node.keys[at] : key > node.keys[at])) at++
    counts.Comparisons += Math.min(at + 1, node.keys.length)
    counts['Nodes visited']++
    const found = !guide && node.keys[at] === key
    t.paint([node, 'look', ...node.keys.slice(0, at + 1)])
    t.hand = found ? null : { id: isNew ? `k:${key}` : 'hand', key, at: String(node.id), gap: at }
    const [before, after] = [node.keys[at - 1], node.keys[at]]
    const where = before === undefined ? `${key} is smaller than ${after}, so take the first link.`
      : after === undefined ? `${key} is ${key === before ? 'not smaller' : 'larger'} than ${before}, so take the last link.`
      : `${key} is ${key === before ? `not smaller than ${before}, but smaller than ${after}` : `between ${before} and ${after}`}, so take the link between them.`
    return { at, found, where }
  }
  /** Walks down until key is found, or there is nowhere left to go. */
  function walk(key: number, line: number, isNew = false) {
    let node = t.root
    const all = new Set<number>()
    const gather = (n: KeyNode | null) => { if (n) (copies && n.kids.length ? null : n.keys.forEach(k => all.add(k)), n.kids.forEach(gather)) }
    gather(node)
    const fresh = isNew && !all.has(key)
    for (;;) {
      if (!node) return { node: null, at: 0, found: false }
      const { at, found, where } = look(node, key, fresh)
      const next: KeyNode | null = node.kids[at] ?? null
      if (found || !next) return { node, at, found }
      say(line, where)
      t.edges.add(next)
      node = next
    }
  }

  /** The parent of a node, and which of its links leads there. */
  function above(node: KeyNode, from = t.root): { parent: KeyNode; at: number } | null {
    if (!from) return null
    const at = from.kids.indexOf(node)
    if (at >= 0) return { parent: from, at }
    for (const kid of from.kids) {
      const hit = kid && above(node, kid)
      if (hit) return hit
    }
    return null
  }

  /** Splits a node in two. The middle key goes up, or a copy of it when a leaf keeps all its keys. */
  function split(node: KeyNode) {
    const mid = node.keys.length >> 1
    const keep = copies && !node.kids.length
    const right = t.make(node.keys.splice(keep ? mid : mid + 1), node.kids.splice(mid + 1))
    const up = keep ? right.keys[0] : node.keys.pop()!
    const place = above(node)
    if (place) {
      place.parent.keys.splice(place.at, 0, up)
      place.parent.kids.splice(place.at + 1, 0, right)
    } else t.root = t.make([up], [node, right])
    return { up, right, parent: place?.parent ?? t.root! }
  }
  /** Moves one key into a node from its left or right neighbour. */
  function borrow(parent: KeyNode, at: number, left: boolean) {
    const node = parent.kids[at]!
    const mate = parent.kids[at + (left ? -1 : 1)]!
    const gap = left ? at - 1 : at
    const spare = left ? mate.keys.pop()! : mate.keys.shift()!
    const direct = copies && !node.kids.length
    node.keys[left ? 'unshift' : 'push'](direct ? spare : parent.keys[gap])
    parent.keys[gap] = !direct ? spare : left ? spare : mate.keys[0]
    if (mate.kids.length) node.kids[left ? 'unshift' : 'push'](left ? mate.kids.pop()! : mate.kids.shift()!)
    return { node, mate, spare, guide: parent.keys[gap] }
  }
  /** Joins two neighbours, with the key that stood between them. */
  function merge(parent: KeyNode, gap: number) {
    const [a, b] = [parent.kids[gap]!, parent.kids[gap + 1]!]
    const [down] = parent.keys.splice(gap, 1)
    parent.kids.splice(gap + 1, 1)
    a.keys.push(...(copies && !a.kids.length ? [] : [down]), ...b.keys)
    a.kids.push(...b.kids)
    if (parent === t.root && !parent.keys.length) t.root = a
    return { node: a, down }
  }
  /** The keys of a node in words. */
  function names(n: KeyNode) {
    return n.keys.length > 1 ? `${n.keys.slice(0, -1).join(', ')} and ${n.keys.at(-1)}` : String(n.keys[0])
  }
  return t
}
export type KeyTree = ReturnType<typeof keyTree>

export const keySearchCode = ['search(key)', '  node = root', '  while node != null', '    if key is one of its keys, return node', '    take the link where key belongs', '  return not found']
export const keySearch = (t: KeyTree) => (key: number) => {
  const { node, found } = t.walk(key, 4)
  t.hand = null
  const seen = t.edges.size + 1
  if (!node) return t.say(5, `The tree is empty, so ${key} is not in it.`)
  t.paint(found ? [node, 'done', key] : [node, 'look'])
  t.say(found ? 3 : 5, found
    ? `Found ${key} after reading ${plural(seen, 'node')}.`
    : `${key} is not here, and there is nowhere left to go. So ${key} is not in the tree. That took ${plural(seen, 'node')}.`)
}

export function drawKeyTree(s: KeyState, box: Box): Shape[] {
  if (!s.blocks.length) return []
  const by = new Map(s.blocks.map(b => [b.id, b]))
  const kids = (b: Block) => b.kids.map(k => by.get(k.to)!)
  const apart = s.chain ? 0.95 : 0.45
  const own = (b: Block) => Math.max(1, b.keys.length) + 0.25
  const wide = (b: Block): number => Math.max(own(b), kids(b).reduce((sum, k) => sum + wide(k) + apart, -apart))
  const [root] = s.blocks
  const u = Math.min(42, (box.w - 12) / wide(root))
  const levels = Math.max(...s.blocks.map(b => b.depth))
  const h = Math.min(30, u * 0.86, (box.h - 12) / (levels + 1.6) / 1.45)
  const top = h * 1.5 + 6
  const gap = levels ? Math.min(92, (box.h - top - h / 2 - 8) / levels) : 0
  const at = new Map<string, { x: number; y: number }>()
  /** Gives each node a strip of its own, and puts it above the middle of its children. */
  const place = (b: Block, from: number) => {
    const room = wide(b)
    const below = kids(b)
    let x = from + (room - below.reduce((sum, k) => sum + wide(k) + apart, -apart)) / 2
    for (const k of below) {
      place(k, x)
      x += wide(k) + apart
    }
    const [first, last] = [below[0], below.at(-1)].map(k => k && at.get(k.id)!.x)
    const middle = first === undefined ? from + room / 2 : (first + last!) / 2
    at.set(b.id, { x: clamp(middle, from + own(b) / 2, from + room - own(b) / 2), y: top + b.depth * gap })
  }
  place(root, 0)
  const left = (box.w - wide(root) * u) / 2
  for (const p of at.values()) p.x = left + p.x * u
  const start = (b: Block, i: number) => at.get(b.id)!.x + (i - b.keys.length / 2) * u

  const out: Shape[] = []
  for (const b of s.blocks) for (const k of b.kids) {
    const to = at.get(k.to)!
    out.push({ id: `e:${k.to}`, kind: 'line', x: start(b, k.gap), y: at.get(b.id)!.y + h / 2, x2: to.x, y2: to.y - h / 2 - 3, tone: k.tone ?? 'line', width: k.tone ? 4 : 2 })
  }
  if (s.chain) {
    const leaves = s.blocks.filter(b => !b.kids.length)
    leaves.slice(1).forEach((b, i) => {
      const [p, q] = [at.get(leaves[i].id)!, at.get(b.id)!]
      const hot = leaves[i].tone === 'done' && b.tone === 'done'
      out.push({ id: `c:${leaves[i].id}`, kind: 'line', x: p.x + (own(leaves[i]) * u) / 2, y: p.y, x2: q.x - (own(b) * u) / 2 - 2, y2: q.y, tone: hot ? 'done' : 'soft', width: hot ? 3 : 2, arrow: true })
    })
  }
  for (const b of s.blocks) {
    const p = at.get(b.id)!
    const frame = { kind: 'box' as const, ...p, w: own(b) * u, h: h + 6, r: 7 }
    out.push({ id: `b:${b.id}`, ...frame, tone: 'dim' })
    if (b.tone) out.push({ id: `o:${b.id}`, ...frame, tone: b.tone, hollow: true, width: 3 })
  }
  const key = (id: string, text: string, x: number, y: number, tone: Tone): Shape => ({ id, kind: 'box', x, y, w: u - 3, h, r: 4, tone, text, size: Math.min(16, u * 0.56, h * 0.7) })
  for (const b of s.blocks) b.keys.forEach((k, i) => out.push(key(k.id, k.text, start(b, i + 0.5), at.get(b.id)!.y, k.tone)))
  if (s.hand) {
    const b = by.get(s.hand.at)!
    out.push(key(s.hand.id, String(s.hand.key), clamp(start(b, s.hand.gap), u / 2, box.w - u / 2), at.get(b.id)!.y - h - 5, 'move'))
  }
  return out
}
