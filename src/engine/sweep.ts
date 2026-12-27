import { meeting, readSegs, type Seg, TOP, touch, turn, writeSegs } from './geometry.ts'
import type { P, Plane } from './plane.ts'
import { pickInt, type Rnd } from './random.ts'
import { recorder } from './record.ts'
import { letter } from './table.ts'
import type { Tone, Topic } from './types.ts'

/** Each line from its left end to its right one. The lower end of an upright line comes first. */
export const fromLeft = (segs: Seg[]) => segs.map(([a, b]): Seg => (a[0] < b[0] || (a[0] === b[0] && a[1] < b[1]) ? [a, b] : [b, a]))
/** Above 0 if the point lies above the line, below 0 if it lies below it. */
export const above = ([a, b]: Seg, p: P) => (a[0] === b[0] ? p[1] - a[1] : turn(a, b, p))

export interface Stop { x: number; y: number; name: string; kind: 'in' | 'out' | 'cross'; a: number; b: number }
/** Records a line that sweeps from left to right over other lines. */
export function sweeper(segs: Seg[], names: string[]) {
  const look = {
    x: null as number | null,
    /** The lines that the sweep line touches, from the lowest to the highest. */
    status: [] as number[],
    stops: [] as Stop[],
    tones: new Map<number, Tone>(),
    crossed: [] as { at: P; name: string }[],
    past: new Set<number>(),
  }
  const rec = recorder(names, (): Plane => ({
    top: TOP,
    spots: segs.map(([p], i) => ({ p, name: letter(i), tone: look.tones.get(i) ?? (look.status.includes(i) ? 'focus' : look.past.has(i) ? 'dim' : 'idle') })),
    cuts: [
      ...segs.map(([from, to], i) => ({ id: letter(i), from, to, tone: look.tones.get(i) ?? (look.status.includes(i) ? 'focus' : look.past.has(i) ? 'line' : 'soft'), width: 4 })),
      ...(look.x !== null ? [{ id: 'sweep', from: [look.x, 0] as P, to: [look.x, TOP] as P, tone: 'red' as const, width: 3 }] : []),
    ],
    marks: look.crossed.map(c => ({ id: c.name, at: c.at, tone: 'done' })),
    rows: [
      { name: 'next stops', room: 8, chars: 5, items: look.stops.slice(0, 8).map((s, i) => ({ id: `s${s.name}`, text: s.name, tone: i ? 'dim' as const : 'idle' as const })) },
      { name: 'on the red line, from top to bottom', room: segs.length, items: [...look.status].reverse().map(i => ({ id: `o${i}`, text: letter(i), tone: look.tones.get(i) ?? 'focus' })) },
    ],
  }))
  return { look, ...rec }
}

/** Lines of different lengths in all directions. */
export function randomSegs(n: number, rnd: Rnd = Math.random): Seg[] {
  const end = (): P => [pickInt(3, 97, rnd), pickInt(3, TOP - 3, rnd)]
  return Array.from({ length: n }, () => {
    for (;;) {
      const [a, b] = [end(), end()]
      const long = Math.hypot(a[0] - b[0], a[1] - b[1])
      if (Math.abs(a[0] - b[0]) > 8 && long < 60) return [a, b]
    }
  })
}

/** What is wrong if the lines do not lie freely: upright lines, lines that only touch, and three lines through one point. */
export function special(segs: Seg[]) {
  const up = segs.findIndex(([a, b]) => a[0] === b[0])
  if (up >= 0) return `Line ${letter(up)} stands upright. Move one of its ends a little to the left or to the right.`
  const at: P[] = []
  for (let i = 0; i < segs.length; i++) for (let j = 0; j < i; j++) {
    const [s, t] = [segs[i], segs[j]]
    if (!touch(s, t)) continue
    if ([turn(...s, t[0]), turn(...s, t[1]), turn(...t, s[0]), turn(...t, s[1])].includes(0)) return `Lines ${letter(j)} and ${letter(i)} touch, but do not cross. Move one of them a little.`
    const p = meeting(s, t)
    if (at.some(q => Math.abs(p[0] - q[0]) < 0.01 && Math.abs(p[1] - q[1]) < 0.01)) return 'Three lines meet in the same point. Move one of them a little.'
    at.push(p)
  }
  return null
}

export const lining = (samples: string[][], start: Seg[], check: (segs: Seg[]) => string | null = () => null): Pick<Topic<Seg[], Plane>, 'input' | 'text' | 'start' | 'tall'> => ({
  input: { kind: 'text', min: 2, max: 9, phoneMax: 6 },
  text: {
    fields: ['Lines: x1 y1 x2 y2 / next'],
    samples,
    read([text], max) {
      const segs = readSegs(text, 2, max)
      return typeof segs === 'string' ? segs : check(segs) ?? segs
    },
    show: segs => [writeSegs(segs)],
    make(n) {
      for (;;) {
        const segs = randomSegs(n)
        if (!check(segs)) return segs
      }
    },
    size: segs => segs.length,
  },
  start,
  tall: true,
})
