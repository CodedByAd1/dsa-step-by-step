import type { Area, Shape, Tone } from './types.ts'
import { clamp } from './record.ts'

export interface TreeDot {
  id: string
  text: string
  /** Small label under the node, such as its balance. */
  tag?: string
  /** Place from left to right, counting every node in sorted order. */
  order: number
  depth: number
  parent?: string
  tone: Tone
  edge?: Tone
  /** Name of the dot on the stage, when it should not follow `id`. */
  key?: string
}

export function drawTree(nodes: TreeDot[], area: Area, largest = 20): Shape[] {
  if (!nodes.length) return []
  const pitch = Math.min(60, area.w / nodes.length)
  const left = area.x + (area.w - pitch * nodes.length) / 2
  const r = clamp(pitch * 0.6, 9, Math.max(9, largest))
  const levels = Math.max(...nodes.map(n => n.depth))
  const gap = levels ? Math.min(74, (area.h - 2 * r - 32) / levels) : 0
  const at = new Map(nodes.map(n => [n.id, { x: left + (n.order + 0.5) * pitch, y: area.y + 14 + r + n.depth * gap }]))
  const out: Shape[] = []
  for (const n of nodes) {
    const p = n.parent && at.get(n.parent)
    const c = at.get(n.id)!
    if (p) out.push({ id: `e:${n.id}`, kind: 'line', x: p.x, y: p.y, x2: c.x, y2: c.y, tone: n.edge ?? 'line', width: n.edge ? 4 : 2 })
  }
  for (const n of nodes) {
    const c = at.get(n.id)!
    out.push({ id: n.key ?? `n:${n.id}`, kind: 'dot', x: c.x, y: c.y, r, tone: n.tone, text: n.text, size: clamp(r * 0.85, 9, 16) })
    if (n.tag) out.push({ id: `t:${n.id}`, kind: 'text', x: c.x, y: c.y + r + 9, tone: 'soft', text: n.tag, size: 13 })
  }
  return out
}
