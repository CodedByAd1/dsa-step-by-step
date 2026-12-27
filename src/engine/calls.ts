import type { Item } from './cells.ts'
import { clamp } from './record.ts'
import type { Area, Shape } from './types.ts'

/** Calls that have not finished, as a pile. The newest one lies on top. `room` is the most that this run needs. */
export function drawCalls(calls: Item[], room: number, a: Area, title = 'call stack'): Shape[] {
  const high = Math.min(34, (a.h - 26) / room)
  const longest = Math.max(12, ...calls.map(c => c.text.length))
  const w = Math.min(a.w - 12, longest > 14 ? 300 : 150)
  const x = a.x + a.w / 2
  const base = a.y + (a.h - 20 + room * high) / 2
  return [
    { id: 'pile', kind: 'line', x: x - w / 2 - 4, y: base + 2, x2: x + w / 2 + 4, y2: base + 2, tone: 'soft', width: 3 },
    { id: 'pile:title', kind: 'text', x, y: base + 14, tone: 'soft', text: title, size: 12.5 },
    ...calls.map((c, i): Shape => ({ id: `call:${c.id}`, kind: 'box', x, y: base - (i + 0.5) * high, w, h: high - 3, r: 5, tone: c.tone ?? 'idle', text: c.text, size: clamp(Math.min(high * 0.58, w / (longest * 0.56)), 8, 16) })),
  ]
}
