import { drawPills, type Pill } from '../../engine/pills.ts'
import { pickInt } from '../../engine/random.ts'
import { among, places } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import type { Tone, Topic } from '../../engine/types.ts'

/** Numbers that are added at a few of 64 places, and the range to add up at the end. */
export interface Puts { puts: [place: number, value: number][]; ask: [from: number, to: number] }
const SIZE = 64
interface Node { lo: number; hi: number; sum: number; depth: number; tone: Tone; left?: Node; right?: Node; parent?: Node }
const name = (x: Node) => (x.lo === x.hi ? String(x.lo) : `${x.lo}–${x.hi}`)

function run({ puts, ask: [a, b] }: Puts) {
  const root: Node = { lo: 1, hi: SIZE, sum: 0, depth: 0, tone: 'idle' }
  const all = () => {
    const out: Node[] = []
    const walk = (x?: Node) => { if (x) { out.push(x); walk(x.left); walk(x.right) } }
    walk(root)
    return out
  }
  const { step, counts, frames } = recorder(['Boxes made', 'Boxes visited'], () => all().map((x): Pill => ({
    id: `${x.lo}:${x.hi}`, label: `${name(x)}: ${x.sum}`, depth: x.depth, parent: x.parent && `${x.parent.lo}:${x.parent.hi}`, tone: x.tone, edge: false, end: false,
  })))
  counts['Boxes made'] = 1
  step(0, `There are ${SIZE} places, and all of them are 0. A full tree would need ${2 * SIZE - 1} boxes. We begin with only the top one.`)
  for (const [at, value] of puts) {
    all().forEach(x => { x.tone = 'idle' })
    let x = root
    const made: string[] = []
    let old = 0
    while (true) {
      x.sum += value
      if (!made.includes(name(x))) { x.tone = 'look'; old++ }
      if (x.lo === x.hi) break
      const mid = Math.floor((x.lo + x.hi) / 2)
      const side = at <= mid ? 'left' : 'right'
      if (!x[side]) {
        if (!made.length) step(3, `Add ${value} at place ${at}. ${old > 1 ? `The ${old} yellow boxes contain this place, so their sums grow by ${value}.` : `The top box contains this place, so its sum grows by ${value}.`} The next box is missing.`)
        x[side] = { lo: side === 'left' ? x.lo : mid + 1, hi: side === 'left' ? mid : x.hi, sum: 0, depth: x.depth + 1, tone: 'move', parent: x }
        counts['Boxes made']++
        made.push(name(x[side]!))
      }
      x = x[side]!
    }
    step(5, made.length ? `Make ${made.length > 1 ? `the ${made.length} boxes` : 'the box'} on the way down to place ${at}: ${made.join(', ')}. No other box is needed.` : `Add ${value} at place ${at}. All boxes on the way are there already, so only their sums grow by ${value}.`)
  }
  all().forEach(x => { x.tone = 'idle' })
  step(6, `Now find the sum of ${among(a, b)}.`)
  let total = 0
  const ask = (x: Node | undefined, lo: number, hi: number) => {
    if (hi < a || b < lo) return
    counts['Boxes visited']++
    if (!x) return step(7, `${places(lo, hi)}: there is no box, so nothing was ever added here. That counts as 0.`)
    if (a <= lo && hi <= b) {
      x.tone = 'done'
      total += x.sum
      return step(8, `${places(lo, hi)}: completely inside. Take ${x.sum}. That makes ${total}.`)
    }
    x.tone = 'focus'
    const mid = Math.floor((lo + hi) / 2)
    const both = a <= mid && b > mid
    step(9, `${places(lo, hi)}: only partly inside. Go on to ${both ? 'both halves' : `places ${a <= mid ? `${lo} to ${mid}` : `${mid + 1} to ${hi}`}`}.`.replace(/places (\d+) to \1\b/, 'place $1'))
    ask(x.left, lo, mid)
    ask(x.right, mid + 1, hi)
  }
  ask(root, 1, SIZE)
  step(9, `The sum of ${among(a, b)} is ${total}. The tree has only ${plural(counts['Boxes made'], 'box').replace('boxs', 'boxes')}, and a full one has ${2 * SIZE - 1}.`)
  return frames
}

const topic: Topic<Puts, Pill[]> = {
  slug: 'dynamic-segment-tree',
  title: 'Dynamic segment tree',
  input: { kind: 'text', min: 1, max: 6, phoneMax: 4 },
  text: {
    fields: ['Add: place number / next', 'Then sum: from to'],
    samples: [['12 5 / 50 8 / 14 3', '10 40'], ['64 1 / 1 9', '1 64'], ['20 7 / 20 4 / 21 6', '18 20'], ['5 5 / 25 25 / 45 45 / 60 60', '20 50'], ['1 1 / 2 2 / 3 3 / 4 4 / 5 5 / 6 6', '2 5']],
    read([text, ask], max) {
      const puts = text.split('/').map(p => p.trim().split(/[\s,]+/).filter(Boolean))
      if (puts.length > max) return `Add up to ${max} numbers, with a / between them. You have ${puts.length}.`
      const wrong = puts.findIndex(p => p.length !== 2 || p.some(v => !/^\d{1,2}$/.test(v)) || Number(p[0]) < 1 || Number(p[0]) > SIZE || Number(p[1]) < 1)
      if (wrong >= 0) return `Part ${wrong + 1} needs a place from 1 to ${SIZE} and a number from 1 to 99, such as 12 5.`
      const [a, b] = /^\s*\d+[\s,]+\d+\s*$/.test(ask) ? ask.trim().split(/[\s,]+/).map(Number) : [0, 0]
      if (a < 1 || b < a || b > SIZE) return `Write the range to add up like this: 10 40. Places go from 1 to ${SIZE}.`
      return { puts: puts.map(([p, v]) => [Number(p), Number(v)]), ask: [a, b] }
    },
    show: ({ puts, ask }) => [puts.map(p => p.join(' ')).join(' / '), ask.join(' ')],
    make(n) {
      const a = pickInt(1, SIZE - 1)
      return { puts: Array.from({ length: n }, () => [pickInt(1, SIZE), pickInt(1, 20)]), ask: [a, pickInt(a + 1, SIZE)] }
    },
    size: ({ puts }) => puts.length,
  },
  start: { puts: [[12, 5], [50, 8], [14, 3]], ask: [10, 40] },
  legend: [['look', 'Changed'], ['move', 'New'], ['focus', 'Partly inside'], ['done', 'Used']],
  pseudo: [
    'add(box, place, value)',
    '  sum = sum + value',
    '  if the box has more than one place',
    '    find the half that contains place',
    '    if it is missing, make it // only now',
    '    add(that half, place, value)',
    'ask(box, from, to)',
    '  if box is missing or outside, return 0',
    '  if box is inside, return its sum',
    '  return ask(left half) + ask(right half)',
  ],
  tall: true,
  run,
  draw: (s, box) => drawPills(s, { x: 0, y: 2, w: box.w, h: box.h - 4 }).shapes,
}
export default topic
