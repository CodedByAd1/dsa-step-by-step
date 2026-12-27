import { clamp } from './record.ts'
import type { Shape, Tone } from './types.ts'

/** A node of a tree over a list. It stands for the places from lo to hi. */
export interface SpanNode { lo: number; hi: number; row: number; text: string; tone: Tone; /** A note that hangs below it. */ tag?: string }
interface Look {
  x(place: number): number
  pitch: number
  top: number
  /** From one row of nodes to the next. */
  row: number
  /** Written small above a node, if there is room. */
  name?(n: SpanNode): string
  /** Nodes stand above their last place, and not above the middle. */
  last?: boolean
}

export const HEAD = 11
/** The places of a node, if it has more than one. */
export const span = (n: SpanNode) => (n.lo < n.hi ? `${n.lo}–${n.hi}` : '')
/** The height of a row, if a tree with this many rows has `h` for itself. */
export const rowFor = (h: number, rows: number) => Math.min(58, (h - HEAD) / rows)

/** Draws the tree. The parent of a node is the smallest node that covers more than it does. */
export function drawSpanTree(nodes: SpanNode[], { x, pitch, top, row, name, last }: Look): Shape[] {
  const key = (n: SpanNode) => `${n.lo}:${n.hi}`
  const at = (n: SpanNode) => ({ x: last ? x(n.hi) : (x(n.lo) + x(n.hi)) / 2, y: top + HEAD + (n.row + 0.5) * row })
  const parent = (n: SpanNode) => nodes.reduce<SpanNode | undefined>((best, p) => (p.lo <= n.lo && n.hi <= p.hi && p.hi - p.lo > n.hi - n.lo && (!best || p.hi - p.lo < best.hi - best.lo) ? p : best), undefined)
  const lit = (n: SpanNode) => n.tone !== 'idle' && n.tone !== 'dim'
  const named = name && row >= 30 && nodes.every(n => name(n).length * 5.4 + 3 <= Math.max(pitch, x(n.hi) - x(n.lo)))
  // Without names there is room for larger nodes.
  const h = Math.min(30, row * (named ? 0.6 : 0.72), pitch - 3)
  const [links, dots]: Shape[][] = [[], []]
  for (const n of nodes) {
    const id = key(n)
    const c = at(n)
    const p = parent(n)
    const up = p && at(p)
    if (up) links.push({ id: `e:${id}`, kind: 'line', x: up.x, y: up.y, x2: c.x, y2: c.y, tone: lit(n) && lit(p) ? 'focus' : 'line', width: lit(n) && lit(p) ? 4 : 2 })
    const most = (last ? 1 : n.hi - n.lo + 1) * pitch - 3
    const size = clamp(Math.min(h * 0.62, (most - 5) / (n.text.length * 0.54)), 7, 16)
    const shape = { kind: 'box' as const, ...c, w: clamp(n.text.length * size * 0.54 + h * 0.5, h, Math.max(h, most)), h, r: h / 2 }
    // An empty node hides the links behind it.
    if (n.text) dots.push({ id: `n:${id}`, ...shape, tone: n.tone, text: n.text, size })
    else dots.push({ id: `u:${id}`, ...shape, tone: 'sheet' }, { id: `n:${id}`, ...shape, tone: lit(n) ? n.tone : 'line', hollow: true, width: lit(n) ? 3 : 1.5 })
    if (named && name(n)) {
      const wide = name(n).length * 5.4
      dots.push({ id: `k:${id}`, kind: 'text', x: c.x + (up && c.x > up.x ? 1 : -1) * (wide / 2 + 3), y: c.y - h / 2 - 6, tone: 'soft', text: name(n), size: 11.5 })
    }
    if (n.tag) dots.push({ id: `tag:${id}`, kind: 'box', x: c.x, y: c.y + h / 2 + 4, w: n.tag.length * 7 + 6, h: Math.min(15, h * 0.65), r: 3, tone: 'move', text: n.tag, size: Math.min(12, h * 0.5) })
  }
  return [...links, ...dots]
}
