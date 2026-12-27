import { signed } from './boards.ts'
import { pickInt } from './random.ts'
import { clamp } from './record.ts'
import type { Box, Shape, Tone } from './types.ts'

/** Bars for numbers that may be below zero. */
export interface SignedBars { bars: { v: number; tone: Tone }[]; /** A line under some of the bars. */ span?: [from: number, to: number] | null }

/** `foot` is the room that is kept free below the bars. */
export function drawSigned({ bars, span }: SignedBars, box: Box, foot: number) {
  const pitch = Math.min(64, (box.w - 24) / bars.length)
  const left = (box.w - pitch * bars.length) / 2
  const x = (i: number) => left + (i + 0.5) * pitch
  const size = clamp(pitch * 0.42, 9, 15)
  const up = Math.max(0, ...bars.map(b => b.v))
  const down = Math.max(0, ...bars.map(b => -b.v))
  const label = size + 4
  const scale = (box.h - foot - 2 * label - 4) / Math.max(1, up + down)
  const zero = label + 2 + up * scale
  const base = box.h - foot
  const shapes: Shape[] = [
    { id: 'zero', kind: 'line', x: left, y: zero, x2: left + pitch * bars.length, y2: zero, tone: 'soft', width: 1.5 },
    ...bars.flatMap((b, i): Shape[] => {
      const h = Math.max(3, Math.abs(b.v) * scale)
      const sign = b.v < 0 ? 1 : -1
      return [
        { id: `b:${i}`, kind: 'box', x: x(i), y: zero + (sign * h) / 2, w: pitch * 0.8, h, r: Math.min(4, pitch * 0.12), tone: b.tone },
        { id: `v:${i}`, kind: 'text', x: x(i), y: zero + sign * (h + size * 0.72), tone: b.tone === 'dim' ? 'soft' : 'ink', text: signed(b.v), size },
      ]
    }),
  ]
  if (span) shapes.push({ id: 'span', kind: 'line', x: x(span[0]) - pitch * 0.4, y: base + 3, x2: x(span[1]) + pitch * 0.4, y2: base + 3, tone: 'done', width: 5 })
  return { shapes, x, pitch, base }
}

/** What both pages about the best run of numbers ask for. */
export const signedText = {
  fields: ['Your numbers, some below zero'],
  samples: [['-2 1 -3 4 -1 2 1 -5 4'], ['5 -9 6 -2 3 -1 4'], ['-8 -3 -6 -2 -5'], ['3 4 -1 2'], ['12 -20 7 9 -3 8 -30 14 5 -2']],
  read([text]: string[], max: number): number[] | string {
    const parts = text.replace(/−/g, '-').split(/[\s,;]+/).filter(Boolean)
    const bad = parts.find(p => !/^-?\d{1,2}$/.test(p))
    if (bad) return `“${bad.slice(0, 12)}” will not work. Use whole numbers from -99 to 99.`
    return parts.length < 2 || parts.length > max ? `Enter 2 to ${max} numbers. You have ${parts.length}.` : parts.map(p => Number(p) || 0)
  },
  show: (a: number[]) => [a.join(' ')],
  make: (n: number) => Array.from({ length: n }, () => pickInt(-15, 15)),
  size: (a: number[]) => a.length,
}
