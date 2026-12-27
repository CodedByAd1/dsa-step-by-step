import { pickInt } from './random.ts'
import { clamp } from './record.ts'
import { letter } from './table.ts'
import type { Area, Shape, Tone, Topic } from './types.ts'

/** Intervals from one place to another, both included, and a place. Which intervals contain it? */
export interface Stab { spans: [from: number, to: number][]; point: number }
export const END = 16

export const stabbing: Pick<Topic<Stab, any>, 'input' | 'text' | 'tall'> = {
  input: { kind: 'text', min: 1, max: 9, phoneMax: 6 },
  text: {
    fields: ['Intervals: from to / next', 'Which contain'],
    samples: [
      ['2 6 / 5 11 / 1 3 / 8 14 / 10 16 / 4 5', '12'], ['1 16 / 3 12 / 7 8 / 5 9', '8'], ['1 2 / 4 5 / 7 8 / 10 11 / 13 14', '12'],
      ['3 9 / 3 9 / 9 9', '9'], ['1 8 / 9 16 / 4 12 / 2 3 / 14 15 / 6 7 / 5 10 / 11 13 / 1 1', '6'],
    ],
    read([text, at], max) {
      const spans = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
      if (spans.length > max) return `Enter up to ${max} intervals, with a / between them. You have ${spans.length}.`
      const wrong = spans.findIndex(p => p.length !== 2 || p.some(v => !/^\d{1,2}$/.test(v)) || Number(p[0]) < 1 || Number(p[0]) > Number(p[1]) || Number(p[1]) > END)
      if (wrong >= 0) return `Interval ${letter(wrong)} needs a beginning and an end from 1 to ${END}, such as 5 11.`
      const point = /^\s*\d{1,2}\s*$/.test(at) ? Number(at) : 0
      return point >= 1 && point <= END ? { spans: spans.map(([a, b]) => [Number(a), Number(b)]), point } : `Choose a place from 1 to ${END}.`
    },
    show: ({ spans, point }) => [spans.map(s => s.join(' ')).join(' / '), String(point)],
    make: n => ({
      spans: Array.from({ length: n }, () => { const a = pickInt(1, END); return [a, Math.min(END, a + pickInt(0, 7))] }),
      point: pickInt(2, END - 1),
    }),
    size: ({ spans }) => spans.length,
  },
  tall: true,
}
export const stabStart: Stab = { spans: [[2, 6], [5, 11], [1, 3], [8, 14], [10, 16], [4, 5]], point: 12 }

export interface Bar { name: string; from: number; to: number; tone: Tone }

/** One bar for each interval, over the places 1 to 16, and a line down through the place that was asked for. */
export function drawIntervals(bars: Bar[], point: number | null, a: Area): { shapes: Shape[]; x: (place: number) => number; pitch: number } {
  const pitch = Math.min(46, (a.w - 12) / END)
  const left = a.x + (a.w - pitch * END) / 2
  const x = (place: number) => left + (place - 0.5) * pitch
  const row = Math.min(28, (a.h - 18) / bars.length)
  const base = a.y + (a.h + row * bars.length - 18) / 2
  const shapes: Shape[] = Array.from({ length: END }, (_, i) => ({ id: `at:${i}`, kind: 'text', x: x(i + 1), y: base + 10, tone: i + 1 === point ? 'ink' : 'soft', text: String(i + 1), size: Math.min(i + 1 === point ? 15 : 12, pitch * 0.62) }))
  if (point) shapes.unshift({ id: 'point', kind: 'box', x: x(point), y: base - (row * bars.length) / 2, w: pitch, h: row * bars.length, r: 3, tone: 'look', alpha: 0.45 })
  bars.forEach((b, i) => shapes.push({
    id: `bar:${b.name}`, kind: 'box', x: (x(b.from) + x(b.to)) / 2, y: base - (bars.length - i - 0.5) * row, w: (b.to - b.from + 1) * pitch - 4, h: row - 4, r: 4, tone: b.tone, text: b.name, size: clamp(row * 0.6, 8, 14),
  }))
  return { shapes, x, pitch }
}
