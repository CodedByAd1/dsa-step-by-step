import type { Box, Shape, Tone } from './types.ts'
import { clamp } from './record.ts'

export type Lane = 0 | 1 | 2
/** A bar in a lane the picture does not have is somewhere else, such as in a bucket or a tree. */
export interface Bar { id: number; v: number; slot: number; lane: Lane; tone: Tone; up?: boolean }
export interface BarsState {
  bars: Bar[]
  /** More lanes give an algorithm more rows to work in, such as the halves of a merge. */
  lanes: 1 | 2 | 3
  marks: { text: string; slot: number }[]
  spans: { id: string; text: string; from: number; to: number; lane: Lane }[]
  /** The value that reaches the top, if it is larger than every bar. */
  peak?: number
}

/** Where a picture of bars puts things. */
export function plan(n: number, box: Box, lanes: number, foot: number, gap: number) {
  const pitch = Math.min(64, (box.w - 24) / n)
  const left = (box.w - pitch * n) / 2
  const lane = (box.h - gap * (lanes - 1)) / lanes
  return { pitch, x: (slot: number) => left + (slot + 0.5) * pitch, base: (l: number) => (l + 1) * lane + l * gap - foot, tall: lane - foot - 26 }
}

/** `foot` is the room for labels under each lane, `gap` the room between two lanes. */
export function drawBars(s: BarsState, box: Box, foot = s.lanes === 1 ? 48 : 28, gap = 0): Shape[] {
  const { pitch, x, base, tall } = plan(s.bars.length, box, s.lanes, foot, gap)
  const top = Math.max(1, s.peak ?? 0, ...s.bars.map(b => b.v))
  const size = clamp(pitch * 0.5, 9, 16)
  const out: Shape[] = []

  for (const p of s.spans) {
    const x1 = x(p.from) - pitch * 0.42
    const x2 = x(p.to) + pitch * 0.42
    const y = base(p.lane) + 6
    out.push({ id: `s:${p.id}`, kind: 'line', x: x1, y, x2, y2: y, tone: 'soft', width: 2 })
    if (x2 - x1 > p.text.length * 6.6) {
      out.push({ id: `st:${p.id}`, kind: 'text', x: (x1 + x2) / 2, y: y + (s.lanes === 1 ? 31 : 13), tone: 'soft', text: p.text, size: 13 })
    }
  }
  for (const b of s.bars) {
    if (b.lane >= s.lanes) continue
    const h = Math.max(4, (b.v / top) * tall)
    const y = base(b.lane) - (b.up ? 8 : 0)
    out.push({ id: `b:${b.id}`, kind: 'box', x: x(b.slot), y: y - h / 2, w: pitch * 0.8, h, r: Math.min(4, pitch * 0.12), tone: b.tone })
    out.push({ id: `v:${b.id}`, kind: 'text', x: x(b.slot), y: y - h - size * 0.75, tone: b.tone === 'dim' ? 'soft' : 'ink', text: String(b.v), size })
  }
  for (const m of s.marks) {
    out.push({ id: `m:${m.text}`, kind: 'text', x: x(m.slot), y: base(0) + 19, tone: 'ink', text: m.text, size: 14 })
  }
  return out
}

/** One call of a method that cuts a list in halves, drawn as a box under its part of the list. */
export interface Part { lo: number; hi: number; depth: number; text: string; tone: Tone }
export const drawParts = (parts: Part[], x: (slot: number) => number, pitch: number, top: number, row: number) => parts.map((c): Shape => {
  const w = (c.hi - c.lo + 1) * pitch - 4
  return {
    id: `call:${c.lo}:${c.hi}`, kind: 'box', x: (x(c.lo) + x(c.hi)) / 2, y: top + (c.depth + 0.5) * row, w, h: row - 3, r: 4,
    tone: c.text ? c.tone : 'line', hollow: !c.text, width: 1.5, text: c.text, size: clamp(Math.min(row * 0.62, w / (Math.max(4, c.text.length) * 0.56)), 7, 15),
  }
})
