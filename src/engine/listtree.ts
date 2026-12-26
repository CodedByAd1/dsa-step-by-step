import type { Bar } from './bars.ts'
import type { Box, Shape } from './types.ts'
import { clamp } from './record.ts'
import { drawTree, type TreeDot } from './tree.ts'

/** The list as a row of cells, with a tree under it. */
export function drawListAndTree(bars: Bar[], nodes: TreeDot[], box: Box): Shape[] {
  const n = bars.length
  const pitch = Math.min(46, (box.w - 16) / n)
  const h = clamp(pitch * 0.7, 16, 28)
  const y = 6 + h / 2
  const x = (slot: number) => (box.w - pitch * n) / 2 + (slot + 0.5) * pitch
  const positions = box.h > 200 && pitch > 13
  const out: Shape[] = []
  for (let slot = 0; slot < n; slot++) {
    out.push({ id: `c:${slot}`, kind: 'box', x: x(slot), y, w: pitch - 2, h, r: 4, tone: 'line', hollow: true, width: 1.5 })
    if (positions) out.push({ id: `p:${slot}`, kind: 'text', x: x(slot), y: 6 + h + 9, tone: 'soft', text: String(slot), size: 11 })
  }
  for (const b of bars) {
    if (b.lane === 0) out.push({ id: `b:${b.id}`, kind: 'box', x: x(b.slot), y, w: pitch - 2, h, r: 4, tone: b.tone, text: String(b.v), size: clamp(pitch * 0.48, 9, 16) })
  }
  const top = 6 + h + (positions ? 18 : 2)
  const levels = Math.max(0, ...nodes.map(d => d.depth)) + 1
  // drawTree keeps room for labels above and below, which these trees do not have.
  const area = { x: 8, y: top - 8, w: box.w - 16, h: box.h - top + 20 }
  return [...out, ...drawTree(nodes, area, { largest: Math.min(20, (area.h - 32) / levels / 2.1) })]
}
