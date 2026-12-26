import type { Box, Shape } from './types.ts'
import { type BarsState, drawBars } from './bars.ts'
import { clamp } from './record.ts'

/** A list on top and buckets below. A number in a bucket has lane 2 and slot = bucket * 100 + its place in it. */
export interface BinsState extends BarsState { labels: string[]; open: number }

export function drawBins(s: BinsState, box: Box): Shape[] {
  const out = drawBars(s, box)
  const top = box.h / 2 + 4
  const tall = box.h - 22 - top
  const wide = (box.w - 16) / s.labels.length
  const cols = Math.max(1, Math.floor((wide - 6) / 30))
  const inside = s.bars.filter(b => b.lane === 2)
  const rows = Math.max(3, ...inside.map(b => Math.floor((b.slot % 100) / cols) + 1))
  const step = Math.min(22, (tall - 4) / rows)
  s.labels.forEach((text, i) => {
    const x = 8 + (i + 0.5) * wide
    const open = i === s.open
    out.push({ id: `bin:${i}`, kind: 'box', x, y: top + tall / 2, w: wide - 4, h: tall, r: 5, tone: open ? 'look' : 'line', hollow: true, width: open ? 3 : 1.5 })
    out.push({ id: `bl:${i}`, kind: 'text', x, y: box.h - 10, tone: open ? 'ink' : 'soft', text, size: clamp((wide / text.length) * 1.7, 9, 14) })
  })
  for (const b of inside) {
    const place = b.slot % 100
    const cell = (wide - 6) / cols
    const h = Math.max(3, step - 2)
    // Same id as its bar, so the bar shrinks into the bucket and grows out of it again.
    out.push({
      id: `b:${b.id}`, kind: 'box', x: 8 + Math.floor(b.slot / 100) * wide + 3 + ((place % cols) + 0.5) * cell, y: top + tall - 3 - (Math.floor(place / cols) + 0.5) * step,
      w: Math.min(34, cell - 3), h, r: 3, tone: b.tone, text: String(b.v), size: clamp(h * 0.85, 7, 15),
    })
  }
  return out
}
