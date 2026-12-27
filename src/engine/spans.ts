import type { Box, Shape, Tone } from './types.ts'

export interface Span { name: string; from: number; to: number; tone: Tone }
/** Things with a beginning and an end, one below the other. */
export interface Spans { spans: Span[]; end: number; /** A line across all of them. */ now?: number; says?: string }

export function drawSpans(s: Spans, box: Box): Shape[] {
  const left = 34
  const wide = box.w - left - 16
  const x = (t: number) => left + (t / s.end) * wide
  const row = Math.min(32, (box.h - 44) / s.spans.length)
  const top = (box.h - row * s.spans.length) / 2
  const base = top + row * s.spans.length
  const step = [1, 2, 3, 4, 6, 12].find(k => (k / s.end) * wide >= 22) ?? 12
  const out: Shape[] = []
  for (let t = 0; t <= s.end; t += step) {
    out.push({ id: `l:${t}`, kind: 'line', x: x(t), y: top, x2: x(t), y2: base + 3, tone: 'line', width: 1 })
    out.push({ id: `t:${t}`, kind: 'text', x: x(t), y: base + 13, tone: 'soft', text: String(t), size: 12 })
  }
  s.spans.forEach((p, i) => {
    const y = top + (i + 0.5) * row
    const w = x(p.to) - x(p.from)
    const text = `${p.from} to ${p.to}`
    out.push({ id: `n:${p.name}`, kind: 'text', x: left - 16, y, tone: 'ink', text: p.name, size: Math.min(15, row * 0.7) })
    out.push({ id: `s:${p.name}`, kind: 'box', x: x(p.from) + w / 2, y, w, h: row - 4, r: 5, tone: p.tone, text: w > text.length * 6 ? text : '', size: Math.min(13, row * 0.6) })
  })
  if (s.now !== undefined) {
    out.push({ id: 'now', kind: 'line', x: x(s.now), y: top - 5, x2: x(s.now), y2: base + 3, tone: 'red', width: 3 })
    if (s.says) out.push({ id: 'says', kind: 'text', x: Math.max(s.says.length * 3.4, Math.min(box.w - s.says.length * 3.4, x(s.now))), y: top - 13, tone: 'ink', text: s.says, size: 13 })
  }
  return out
}
