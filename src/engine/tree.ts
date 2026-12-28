import type { Bar } from './bars.ts'
import type { Area, Shape, Tone } from './types.ts'
import { clamp } from './record.ts'

export interface TreeDot {
  id: string
  text: string
  /** Small label under the node, such as its balance. */
  tag?: string
  /** Place from left to right. In a binary tree this counts every node in sorted order. */
  order: number
  depth: number
  parent?: string
  tone: Tone
  /** A circle around the node, for trees where the colour of the node already means something. */
  ring?: Tone
  edge?: Tone
  /** The letter on the link to the parent, before a rotation: is this the left or the right child? */
  side?: 'L' | 'R'
  dash?: boolean
  /** The link points from the child to its parent. */
  climbs?: boolean
  /** Drawn as a square, for a place without a node. */
  empty?: boolean
  /** Name of the dot on the stage, when it should not follow `id`. */
  key?: string
}
interface Fit {
  largest?: number
  /** Size of a node, as a part of one place. */
  part?: number
  /** The final size of a tree that is still growing, so that it does not move while it grows. */
  columns?: number
  levels?: number
}

type Spot = { x: number; y: number }
/** L or R beside a link, in the nearest place where it covers nothing. It is square, so that it does not look like a node. */
function letter(id: string, text: 'L' | 'R', p: Spot, c: Spot, r: number, area: Area, taken: Shape[]): Shape {
  const length = Math.hypot(p.x - c.x, p.y - c.y)
  // To the outer side of the link, so up and to the left of a link that goes left.
  const outer = text === 'L' ? 1 : -1
  const [ox, oy] = [(outer * (p.y - c.y)) / length, (outer * (c.x - p.x)) / length]
  let best = { x: 0, y: 0, w: 0, room: -Infinity }
  for (const w of [clamp(r * 1.15, 14, 20), 14, 12]) for (const far of [5, 9, -5 - w, 14, -9 - w]) for (const along of [0.5, 0.4, 0.6, 0.3, 0.7]) {
    const x = p.x + (c.x - p.x) * along + ox * (far + w / 2)
    const y = p.y + (c.y - p.y) * along + oy * (far + w / 2)
    const free = taken.map(s => {
      const [dx, dy] = [Math.max(0, Math.abs(s.x - x) - w / 2), Math.max(0, Math.abs(s.y - y) - w / 2)]
      return s.kind === 'dot' ? Math.hypot(dx, dy) - s.r! : s.kind === 'box' ? Math.hypot(Math.max(0, dx - s.w! / 2), Math.max(0, dy - s.h! / 2)) : Math.hypot(Math.max(0, dx - s.text!.length * 4), Math.max(0, dy - 7))
    })
    const room = Math.min(2, x - w / 2 - area.x, area.x + area.w - x - w / 2, y - w / 2 - area.y, ...free)
    if (room > best.room) best = { x, y, w, room }
    if (room === 2) return shape()
  }
  return shape()
  function shape(): Shape { return { id: `s:${id}`, kind: 'box', x: best.x, y: best.y, w: best.w, h: best.w, r: 4, tone: 'focus', text, size: best.w * 0.75 } }
}

export function drawTree(nodes: TreeDot[], area: Area, { largest = 20, part = 0.6, columns, levels }: Fit = {}): Shape[] {
  if (!nodes.length) return []
  columns ??= Math.max(...nodes.map(n => n.order)) + 1
  levels ??= Math.max(...nodes.map(n => n.depth))
  const pitch = Math.min(60, area.w / columns)
  const left = area.x + (area.w - pitch * columns) / 2
  // Where there is little height, smaller nodes keep the levels apart.
  let r = clamp(Math.min(pitch * part, (area.h - 32) / (1.5 * Math.min(levels, 5) + 2)), 9, Math.max(9, largest))
  const gap = levels ? Math.min(74, (area.h - 2 * r - 32) / levels) : 0
  // In a long chain each node is only a little lower than the last, so the nodes shrink until none covers another.
  // Two nodes right above each other also need room for the link between them.
  nodes.forEach((a, i) => nodes.slice(i + 1).forEach(b => {
    const apart = Math.hypot((a.order - b.order) * pitch, (a.depth - b.depth) * gap)
    r = Math.min(r, a.order === b.order ? apart / 2.8 : apart / 2 - 1)
  }))
  r = Math.max(7, r)
  const at = new Map(nodes.map(n => [n.id, { x: left + (n.order + 0.5) * pitch, y: area.y + 14 + r + n.depth * gap }]))
  const out: Shape[] = []
  for (const n of nodes) {
    const p = n.parent && at.get(n.parent)
    const c = at.get(n.id)!
    if (!p) continue
    const line = { id: `e:${n.id}`, kind: 'line' as const, tone: n.edge ?? 'line', width: n.edge ? 4 : 2, dash: n.dash }
    const cut = (r + 2) / Math.hypot(p.x - c.x, p.y - c.y)
    out.push(n.climbs ? { ...line, x: c.x, y: c.y, x2: p.x + (c.x - p.x) * cut, y2: p.y + (c.y - p.y) * cut, arrow: true } : { ...line, x: p.x, y: p.y, x2: c.x, y2: c.y })
  }
  for (const n of nodes) {
    const c = at.get(n.id)!
    const size = clamp(r * 0.85, 9, 16)
    out.push(n.empty
      ? { id: n.key ?? `n:${n.id}`, kind: 'box', x: c.x, y: c.y, w: r * 1.4, h: r * 1.4, r: 2, tone: n.tone }
      : { id: n.key ?? `n:${n.id}`, kind: 'dot', x: c.x, y: c.y, r, tone: n.tone, text: n.text, size })
    if (n.ring) out.push({ id: `r:${n.id}`, kind: 'dot', x: c.x, y: c.y, r: r + 1, tone: n.ring, hollow: true, width: n.ring === 'line' ? 2 : 4 })
    if (n.tag && pitch > 14) out.push({ id: `t:${n.id}`, kind: 'text', x: c.x, y: c.y + r + 9, tone: 'soft', text: n.tag, size: 13 })
  }
  const taken = out.filter(s => s.kind !== 'line')
  for (const n of nodes) {
    if (!n.side) continue
    const mark = letter(n.id, n.side, at.get(n.parent!)!, at.get(n.id)!, r, area, taken)
    taken.push(mark)
    out.push(mark)
  }
  return out
}

/** A list seen as a tree: the children of position i start at d * i + 1. Only the first `size` positions have links. */
export function heapNodes(bars: Bar[], size: number, d = 2): TreeDot[] {
  const n = Math.max(-1, ...bars.map(b => b.slot)) + 1
  const order: number[] = []
  const depth: number[] = []
  let next = 0
  const walk = (i: number, level: number) => {
    if (i >= n) return
    depth[i] = level
    const first = d * i + 1
    for (let c = 0; c < d; c++) {
      if (d === 2 && c === 1) order[i] = next++
      walk(first + c, level + 1)
    }
    // With more children a parent stands above the middle of them, so only leaves need a column.
    if (d > 2) order[i] = first < n ? (order[first] + order[Math.min(first + d, n) - 1]) / 2 : next++
  }
  walk(0, 0)
  return bars.map(b => ({
    id: String(b.slot), key: `n:${b.id}`, text: String(b.v), order: order[b.slot], depth: depth[b.slot],
    parent: b.slot && b.slot < size ? String(Math.floor((b.slot - 1) / d)) : undefined, tone: b.tone,
  }))
}
