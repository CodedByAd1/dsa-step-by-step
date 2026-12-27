import type { Area, Shape, Tone } from './types.ts'

/** A node of a tree that shows a whole piece of text. */
export interface Pill { id: string; label: string; depth: number; parent?: string; tone: Tone; edge: boolean; end: boolean; /** Written below it. */ tag?: string }

/** Draws a tree whose nodes are as wide as their texts, and says where each node stands. The root comes first, and `apart` is the space beside a text, in letters. */
export function drawPills(nodes: Pill[], area: Area, apart = 1.7): { shapes: Shape[]; at: Map<string, { x: number; y: number }>; h: number } {
  const kids = new Map(nodes.map(n => [n.id, nodes.filter(k => k.parent === n.id)]))
  // Widths are counted in letters, so that long labels get more room.
  const own = (n: Pill) => Math.max(1, n.label.length) + apart
  const wide = (n: Pill): number => Math.max(own(n), kids.get(n.id)!.reduce((sum, k) => sum + wide(k), 0))
  const [root] = nodes
  const u = Math.min(12, (area.w - 12) / wide(root))
  const levels = Math.max(...nodes.map(n => n.depth))
  const foot = nodes.some(n => n.tag) ? 13 : 0
  const high = area.h - foot
  const h = Math.min(28, u * 2.6, high / (levels + 1) / 1.5)
  const gap = levels ? Math.min(72, (high - h - 8) / levels) : 0
  const at = new Map<string, { x: number; y: number }>()
  const place = (n: Pill, from: number) => {
    const below = kids.get(n.id)!
    let x = from + (wide(n) - below.reduce((sum, k) => sum + wide(k), 0)) / 2
    for (const k of below) {
      place(k, x)
      x += wide(k)
    }
    const middle = below.length ? (at.get(below[0].id)!.x + at.get(below.at(-1)!.id)!.x) / 2 : from + wide(n) / 2
    at.set(n.id, { x: Math.min(Math.max(middle, from + own(n) / 2), from + wide(n) - own(n) / 2), y: area.y + h / 2 + 2 + n.depth * gap })
  }
  place(root, 0)
  const left = area.x + (area.w - wide(root) * u) / 2
  for (const p of at.values()) p.x = left + p.x * u
  const shapes = [
    ...nodes.flatMap((n): Shape[] => {
      if (n.parent === undefined) return []
      const [a, b] = [at.get(n.parent)!, at.get(n.id)!]
      return [{ id: `e:${n.id}`, kind: 'line', x: a.x, y: a.y, x2: b.x, y2: b.y, tone: n.edge ? 'focus' : 'line', width: n.edge ? 4 : 2 }]
    }),
    ...nodes.flatMap((n): Shape[] => {
      const p = at.get(n.id)!
      const frame = { kind: 'box' as const, ...p, w: (own(n) - apart + 1.1) * u, h, r: h / 2 }
      return [
        { id: `n:${n.id}`, ...frame, tone: n.tone, text: n.label, size: Math.min(17, u * 1.6, h * 0.72) },
        ...(n.end ? [{ id: `r:${n.id}`, ...frame, tone: 'ink' as const, hollow: true, width: 3 }] : []),
        ...(n.tag ? [{ id: `g:${n.id}`, kind: 'text' as const, x: p.x, y: p.y + h / 2 + 8, tone: 'soft' as const, text: n.tag, size: 12 }] : []),
      ]
    }),
  ]
  return { shapes, at, h }
}
