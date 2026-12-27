import type { Item } from './cells.ts'
import { parseNumbers } from './parse.ts'
import { numbers, pickInt } from './random.ts'
import { clamp, recorder } from './record.ts'
import type { Area, Box, Shape, Tone, Topic } from './types.ts'

/** A list, and what to do with it: build the helper, ask for the range from a to b, or write b into place a. Places count from 1. */
export interface Ask { list: number[]; what: typeof WHAT[number]; a: number; b: number }
const WHAT = ['Ask', 'Build', 'Change'] as const

/** What the pages about ranges share. */
export const asking: Pick<Topic<Ask, any>, 'input' | 'text'> = {
  input: { kind: 'text', min: 2, max: 16, phoneMax: 10, pairMax: 12 },
  text: {
    fields: ['Your numbers', ['What to do', [...WHAT]], 'From', 'To, or new value'],
    samples: [
      ['5 8 6 3 2 7 2 6', 'Ask', '3', '7'], ['5 8 6 3 2 7 2 6', 'Build', '1', '8'], ['5 8 6 3 2 7 2 6', 'Change', '4', '9'],
      ['12 40 7 31 25 18 9 60 33 4', 'Ask', '2', '9'], ['9 8 7 6 5 4 3 2 1 9 8 7 6 5 4 3', 'Ask', '2', '15'], ['20 11 45', 'Ask', '1', '3'],
    ],
    read([text, what, from, to], max) {
      const list = parseNumbers(text, 2, max)
      if (typeof list === 'string') return list
      const [a, b] = [from, to].map(t => (/^\s*\d{1,2}\s*$/.test(t) ? Number(t) : 0))
      if (what !== 'Build' && (a < 1 || a > list.length)) return `Choose a place from 1 to ${list.length}.`
      if (what === 'Ask' && (b < a || b > list.length)) return `The range ends at a place from ${a} to ${list.length}.`
      if (what === 'Change' && !b) return 'Use a whole number from 1 to 99 as the new number.'
      return { list, what: what as Ask['what'], a: clamp(a, 1, list.length), b: Math.max(1, b) }
    },
    show: ({ list, what, a, b }) => [list.join(' '), what, String(a), String(b)],
    make(n) {
      const a = pickInt(1, n - 1)
      return { list: numbers(n, 'random'), what: 'Ask', a, b: pickInt(a + 1, n) }
    },
    size: ({ list }) => list.length,
  },
}

/** Stands above the numbers that it is about. */
export interface RangeBox { lo: number; hi: number; row: number; text: string; tone: Tone; /** Written small at its right end. */ tag?: string }
export interface Ranges {
  list: Item[]
  boxes: RangeBox[]
  rows: number
  /** The places that were asked for. */
  want?: [from: number, to: number]
}

export const rangeBoxes = (boxes: RangeBox[], x: (place: number) => number, pitch: number, top: number, row: number) => boxes.flatMap((b): Shape[] => {
  const w = (b.hi - b.lo + 1) * pitch - 4
  const y = top + (b.row + 0.5) * row
  const id = `${b.lo}:${b.hi}`
  const size = clamp(Math.min(row * 0.6, w / (Math.max(2, b.text.length) * 0.6)), 7, 15)
  const tag = b.tag && b.tag.length * 7 + 6
  return [
    { id: `box:${id}`, kind: 'box', x: (x(b.lo) + x(b.hi)) / 2, y, w, h: row - 4, r: 4, tone: b.text ? b.tone : 'line', hollow: !b.text, width: 1.5, text: b.text, size },
    ...(tag ? [{ id: `tag:${id}`, kind: 'box' as const, x: x(b.hi) + pitch / 2 - 5 - tag / 2, y, w: tag, h: Math.min(16, row - 8), r: 3, tone: 'move' as const, text: b.tag, size: Math.min(12, row * 0.5) }] : []),
  ]
})

export function drawRanges(s: Ranges, box: Box, a: Area = { x: 0, y: 0, ...box }): Shape[] {
  const n = s.list.length
  const foot = 26
  const pitch = Math.min(64, (a.w - 12) / n)
  const row = Math.min(40, (a.h - foot - 4) / (s.rows + 1.2))
  const left = a.x + (a.w - pitch * n) / 2
  const top = a.y + (a.h - foot - row * (s.rows + 1.2)) / 2
  const x = (place: number) => left + (place - 0.5) * pitch
  const y = top + (s.rows + 0.7) * row
  return [
    ...rangeBoxes(s.boxes, x, pitch, top, row),
    ...s.list.flatMap((item, i): Shape[] => [
      { id: `v:${item.id}`, kind: 'box', x: x(i + 1), y, w: pitch - 4, h: row - 4, r: 4, tone: item.tone ?? 'idle', text: item.text, size: clamp(Math.min(row * 0.6, pitch * 0.5), 7, 16) },
      { id: `p:${i}`, kind: 'text', x: x(i + 1), y: y + row / 2 + 6, tone: 'soft', text: String(i + 1), size: 11.5 },
    ]),
    ...(s.want ? [{ id: 'want', kind: 'line' as const, x: x(s.want[0]) - pitch * 0.4, y: y + row / 2 + 17, x2: x(s.want[1]) + pitch * 0.4, y2: y + row / 2 + 17, tone: 'look' as const, width: 5 }] : []),
  ]
}

export const places = (a: number, b: number) => (a === b ? `Place ${a}` : `Places ${a} to ${b}`)

/** The same inside a sentence. */
export const among = (a: number, b: number) => places(a, b).toLowerCase()

interface Kind {
  /** The sum, or the smallest number. */
  name: string
  join(a: number, b: number): number
  /** Changes nothing when it is joined to a number. */
  none: number
  how(a: number, b: number): string
}
export const SUM: Kind = { name: 'sum', join: (a, b) => a + b, none: 0, how: (a, b) => `${a} + ${b} = ${a + b}` }
export const LEAST: Kind = { name: 'smallest number', join: Math.min, none: Infinity, how: (a, b) => (a === b ? `both halves have ${a}` : `the smaller one of ${a} and ${b} is ${Math.min(a, b)}`) }

/** A tree of boxes over a list. Each box holds the answer for the numbers under it. */
export function segmentTree(slug: string, title: string, kind: Kind): Topic<Ask, Ranges> {
  const { name, join, none, how } = kind
  const short = name.split(' ')[0]
  function run({ list, what, a, b }: Ask) {
    const now = [...list]
    const boxes: (RangeBox & { v: number })[] = []
    const find = (lo: number, hi: number) => boxes.find(x => x.lo === lo && x.hi === hi)!
    let lit = new Set<number>()
    let want: Ranges['want']
    const plan = (lo: number, hi: number, row: number) => {
      boxes.push({ lo, hi, row, v: none, text: '', tone: 'idle' })
      if (lo === hi) return
      const mid = Math.floor((lo + hi) / 2)
      plan(lo, mid, row + 1)
      plan(mid + 1, hi, row + 1)
    }
    plan(1, list.length, 0)
    const rows = Math.max(...boxes.map(x => x.row)) + 1
    const { step, counts, frames } = recorder(what === 'Ask' ? ['Boxes visited', 'Boxes used'] : what === 'Build' ? ['Boxes filled'] : ['Boxes changed'], (): Ranges => ({
      list: now.map((v, i) => ({ id: String(i), text: String(v), tone: lit.has(i + 1) ? 'look' : 'idle' })), boxes: boxes.map(x => ({ ...x })), rows, want,
    }))
    const write = (x: RangeBox & { v: number }, v: number, tone: Tone) => Object.assign(x, { v, text: String(v), tone })
    const calm = () => boxes.forEach(x => { x.tone = 'idle' })
    const build = (lo: number, hi: number, loud: boolean): RangeBox & { v: number } => {
      const box = find(lo, hi)
      if (lo === hi) {
        counts['Boxes filled']++
        return write(box, now[lo - 1], 'look')
      }
      const mid = Math.floor((lo + hi) / 2)
      const [l, r] = [build(lo, mid, loud), build(mid + 1, hi, loud)]
      if (loud) calm()
      write(l, l.v, 'look')
      write(r, r.v, 'look')
      write(box, join(l.v, r.v), 'move')
      counts['Boxes filled']++
      if (loud) step(3, `${places(lo, hi)}: ${how(l.v, r.v)}. Write it into the box above them.`)
      return box
    }
    if (what === 'Build') {
      step(0, `Each box stands for all numbers under it. The top box has all ${list.length}, and each box is cut into two halves.`)
      build(1, list.length, true)
      calm()
      step(3, `The tree is ready: ${boxes.length} boxes for ${list.length} numbers. The ${name} of any range can now be put together from a few boxes.`)
      return frames
    }
    build(1, list.length, false)
    delete counts['Boxes filled']
    calm()
    if (what === 'Change') {
      step(0, `The tree is built. Now place ${a} changes from ${now[a - 1]} to ${b}. Only the boxes above place ${a} have to change.`)
      now[a - 1] = b
      lit = new Set([a])
      const path = boxes.filter(x => x.lo <= a && a <= x.hi).reverse()
      for (const x of path) {
        calm()
        counts['Boxes changed']++
        if (x.lo === x.hi) {
          write(x, b, 'move')
          step(1, `Write ${b} into the smallest box above place ${a}.`)
          continue
        }
        const mid = Math.floor((x.lo + x.hi) / 2)
        const [l, r] = [find(x.lo, mid), find(mid + 1, x.hi)]
        l.tone = r.tone = 'look'
        write(x, join(l.v, r.v), 'move')
        step(3, `${places(x.lo, x.hi)}: ${how(l.v, r.v)}.`)
      }
      calm()
      path.forEach(x => { x.tone = 'done' })
      step(3, `Done. ${counts['Boxes changed']} of ${boxes.length} boxes were changed, one on each level.`)
      return frames
    }
    want = [a, b]
    let total = none
    step(0, `Find the ${name} of ${among(a, b)}. The tree is already built. Begin with the top box.`)
    const ask = (lo: number, hi: number) => {
      const box = find(lo, hi)
      counts['Boxes visited']++
      if (hi < a || b < lo) {
        box.tone = 'dim'
        step(1, `${places(lo, hi)}: outside of the range. Leave ${lo === hi ? 'it' : 'them'} out.`)
      } else if (a <= lo && hi <= b) {
        counts['Boxes used']++
        box.tone = 'done'
        const first = total === none && counts['Boxes used'] === 1
        const said = first ? `Take ${box.v}.` : name === 'sum' ? `Take ${box.v}: ${how(total, box.v)}.` : `Take ${box.v}. The smallest so far is ${join(total, box.v)}.`
        total = join(total, box.v)
        step(2, `${places(lo, hi)}: completely inside, so there is no need to look further down. ${said}`)
      } else {
        box.tone = 'look'
        const mid = Math.floor((lo + hi) / 2)
        step(3, `${places(lo, hi)}: only partly inside. Ask both halves, ${lo} to ${mid} and ${mid + 1} to ${hi}.`)
        ask(lo, mid)
        ask(mid + 1, hi)
        box.tone = 'focus'
      }
    }
    ask(1, list.length)
    step(3, `The ${name} of ${among(a, b)} is ${total}. The green box${counts['Boxes used'] > 1 ? 'es' : ''} together cover${counts['Boxes used'] > 1 ? '' : 's'} exactly this range.`)
    return frames
  }
  return {
    slug, title, ...asking,
    start: { list: [5, 8, 6, 3, 2, 7, 2, 6], what: 'Build', a: 3, b: 7 },
    legend: [['look', 'Being read'], ['move', 'Being written'], ['done', 'Used'], ['dim', 'Outside']],
    pseudo: ({ what }) => what === 'Build' ? [
      'build(lo, hi)',
      `  if lo = hi, ${short} = a[lo]`,
      '  mid = (lo + hi) / 2',
      name === 'sum' ? '  sum = build(lo, mid) + build(mid + 1, hi)' : '  smallest = min(both halves)',
    ] : what === 'Change' ? [
      'change(place, value)',
      `  its smallest box = value`,
      '  for each box above it, going up',
      name === 'sum' ? '    sum = left half + right half' : '    smallest = min(left half, right half)',
    ] : [
      'ask(box, from, to)',
      `  if box is outside, return ${name === 'sum' ? '0' : 'infinity'}`,
      `  if box is inside, return its ${short}`,
      name === 'sum' ? '  return ask(left half) + ask(right half)' : '  return min(ask(left half), ask(right half))',
    ],
    run,
    draw: (s, box) => drawRanges(s, box),
  }
}
