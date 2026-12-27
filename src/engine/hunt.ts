import { type BarsState, drawBars, plan } from './bars.ts'
import { parseNumbers } from './parse.ts'
import { numbers, pickInt, shuffle } from './random.ts'
import { inside, nth } from './record.ts'
import { type Item, sorter } from './sorter.ts'
import type { Box, Shape, Tone, Topic } from './types.ts'

/** A list, and the number to look for in it. */
export interface Hunt { list: number[]; goal: number }
export interface HuntState extends BarsState { goal: number }

/** What the pages about searching share. `sorted` puts the numbers in order first. */
export function hunting(sorted: boolean): Pick<Topic<Hunt, HuntState>, 'input' | 'text' | 'draw' | 'tap' | 'tapHint'> {
  const order = (list: number[]) => (sorted ? list.sort((a, b) => a - b) : list)
  return {
    input: { kind: 'text', min: 2, max: 40, phoneMax: 20, pairMax: 24 },
    text: {
      strict: sorted,
      fields: [sorted ? 'Sorted numbers' : 'Your numbers', 'Search for'],
      samples: [['5 9 14 20 26 33 41 58 67 72 80 95', '20'], ['3 8 11 19 24 30 37 42 55 61 76 88', '90'], ['10 20 30 40 50 60 70 80 90', '70'], ['1 2 3 4 5 6 7 8 9 99', '9'], ['12 25 31 46 52 63 79 84', '12']]
        .map(([list, goal]) => [sorted ? list : list.split(' ').reverse().join(' '), goal]),
      read([text, wanted], max) {
        const list = parseNumbers(text, 2, max)
        if (typeof list === 'string') return list
        if (!/^\s*\d{1,2}\s*$/.test(wanted) || Number(wanted) < 1) return 'Search for a whole number from 1 to 99.'
        return { list: order(list), goal: Number(wanted) }
      },
      show: ({ list, goal }) => [list.join(', '), String(goal)],
      make(n) {
        const list = order(shuffle(Array.from({ length: 99 }, (_, i) => i + 1)).slice(0, n))
        // Now and then the number is not in the list.
        return { list, goal: Math.random() < 0.75 ? list[pickInt(0, n - 1)] : pickInt(1, 99) }
      },
      size: ({ list }) => list.length,
    },
    draw: drawHunt,
    tap({ list }, _, box, tx) {
      const { pitch, x } = plan(list.length, box, 1, FOOT, 0)
      const slot = list.findIndex((_, i) => Math.abs(tx - x(i)) <= pitch / 2)
      return slot < 0 ? null : { list, goal: list[slot] }
    },
    tapHint: 'Tap a bar to find it.',
  }
}
export const huntLegend: [Tone, string][] = [['look', 'Being checked'], ['done', 'Found'], ['dim', 'Ruled out']]
export const SORTED = [4, 9, 13, 18, 22, 27, 31, 36, 42, 49, 53, 58, 64, 71, 77, 85]

const FOOT = 56

/** Bars with their positions and markers under them, and a dashed line as high as the number we look for. */
function drawHunt(s: HuntState, box: Box): Shape[] {
  const n = s.bars.length
  const { pitch, x, base, tall } = plan(n, box, 1, FOOT, 0)
  const floor = base(0)
  const peak = Math.max(s.goal, ...s.bars.map(b => b.v)) * 1.15
  const out = drawBars({ ...s, marks: [], spans: [], peak }, box, FOOT)
  if (pitch >= 13) for (let i = 0; i < n; i++) out.push({ id: `p:${i}`, kind: 'text', x: x(i), y: floor + 10, tone: 'soft', text: String(i), size: 11 })
  const y = floor - (s.goal / peak) * tall
  // The line leaves a gap at a number that it would cross out.
  for (const b of s.bars) {
    const over = y - (floor - Math.max(4, (b.v / peak) * tall))
    if (over > -3 || over < -20) out.push({ id: `goal:${b.slot}`, kind: 'line', x: x(b.slot) - pitch / 2, y, x2: x(b.slot) + pitch / 2, y2: y, tone: 'ink', width: 1.5, dash: true })
  }
  out.push({ id: 'goal:text', kind: 'text', x: box.w / 2, y: 8, tone: 'ink', text: `looking for ${s.goal}, as high as the dashed line`, size: 13 })
  // Two names that would touch go below each other.
  const ends = [-Infinity, -Infinity, -Infinity]
  for (const m of s.marks.slice().sort((a, b) => a.slot - b.slot)) {
    const mx = inside(m.text, x(m.slot), { x: 0, w: box.w })
    const half = m.text.length * 3.8
    const row = Math.max(0, ends.findIndex(e => mx - half > e + 4))
    ends[row] = mx + half
    out.push({ id: `m:${m.text}`, kind: 'text', x: mx, y: floor + 24 + row * 13, tone: 'ink', text: m.text, size: 13 })
  }
  return out
}

/** Steps through a list, and counts how many different numbers have been read. */
export function hunter({ list, goal }: Hunt) {
  const k = sorter(list, 1, ['Numbers read'], () => ({ goal }))
  const read = new Set<Item>()
  return {
    ...k,
    goal,
    n: list.length,
    /** Reads numbers and lights them up. */
    look(line: number, note: string, ...slots: number[]) {
      for (const i of slots) read.add(k.a[i])
      k.counts['Numbers read'] = read.size
      k.step(line, note, { look: slots.map(i => k.a[i]) })
    },
    mark(marks: Record<string, number>) {
      const at = new Map<number, string[]>()
      for (const [name, slot] of Object.entries(marks)) at.set(slot, [...(at.get(slot) ?? []), name])
      k.s.marks = [...at].map(([slot, names]) => ({ text: names.join(', '), slot }))
    },
    found(line: number, i: number) {
      k.s.marks = []
      k.s.done.add(k.a[i])
      const c = read.size
      k.step(line, `${k.a[i].v} is the number we want. It is at position ${i}. The search read ${c} of the ${list.length} numbers.`)
      return k.frames
    },
    missing(line: number, why: string) {
      k.s.marks = []
      k.s.part = () => false
      k.step(line, `${why} So ${goal} is not in the list.`)
      return k.frames
    },
  }
}

/** Binary search between two positions. The line numbers count from the line that says low and high. */
export function halve(h: ReturnType<typeof hunter>, low: number, high: number, line: number) {
  const { a, s, goal } = h
  while (low <= high) {
    const mid = Math.floor((low + high) / 2)
    const [from, to] = [low, high]
    s.part = slot => slot >= from && slot <= to
    h.mark({ low, mid, high })
    h.look(line + 1, low === high ? `Only position ${mid} is left. It holds ${a[mid].v}.` : `The middle of positions ${low} to ${high} is ${mid}. It holds ${a[mid].v}.`, mid)
    if (a[mid].v === goal) return h.found(line + 2, mid)
    const small = a[mid].v < goal
    const old = a[mid].v
    if (small) low = mid + 1
    else high = mid - 1
    const [f, t] = [low, high]
    s.part = slot => slot >= f && slot <= t
    h.mark(low <= high ? { low, high } : {})
    const gone = small ? mid - from + 1 : to - mid + 1
    h.step(small ? line + 3 : line + 4, `${old} is ${small ? 'smaller' : 'larger'} than ${goal}, so ${goal} can only be ${small ? 'to its right' : 'to its left'}. ${gone === 1 ? 'That rules out 1 number.' : `That rules out ${gone} numbers at once.`}`)
  }
  return h.missing(line + 5, 'low has passed high, so no position is left.')
}

/** A list, and which of its numbers is wanted: the smallest is number 1. */
export interface Rank { list: number[]; k: number }
export interface RankState extends BarsState { k: number }
export const RANK: Rank = { list: [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38], k: 5 }

/** What the pages about the kth smallest number share. */
export const ranking: Pick<Topic<Rank, RankState>, 'input' | 'text'> = {
  input: { kind: 'text', min: 2, max: 31, phoneMax: 15, pairMax: 20 },
  text: {
    fields: ['Your numbers', 'Which smallest'],
    samples: [['30 10 50 20 40', '3'], ['91 82 73 64 55 46 37 28 19', '2'], ['5 10 15 20 25 30 35 40 45 50 55 60', '9'], ['7 7 3 3 9 9 5 5 7', '6'], ['64 12 88 31 47 5 73 26 59 90 18', '6']],
    read([text, wanted], max) {
      const list = parseNumbers(text, 2, max)
      if (typeof list === 'string') return list
      const k = /^\s*\d{1,2}\s*$/.test(wanted) ? Number(wanted) : 0
      return k >= 1 && k <= list.length ? { list, k } : `Choose from 1, the smallest, to ${list.length}, the largest.`
    },
    show: ({ list, k }) => [list.join(', '), String(k)],
    make: n => ({ list: numbers(n, 'random'), k: pickInt(1, n) }),
    size: ({ list }) => list.length,
  },
}

/** Bars, with a frame around the place where the wanted number belongs. */
export function drawRank(s: RankState, box: Box): Shape[] {
  // One more line of words than under other bars.
  const foot = FOOT + 10
  const { pitch, x, base, tall } = plan(s.bars.length, box, 1, foot, 0)
  const at = x(s.k - 1)
  const text = `the ${nth(s.k)} smallest belongs here`
  return [
    { id: 'place', kind: 'box', x: at, y: base(0) - tall / 2 - 9, w: pitch, h: tall + 28, r: 6, tone: 'soft', hollow: true, width: 2 },
    ...drawBars(s, box, foot),
    { id: 'place:text', kind: 'text', x: inside(text, at, { x: 0, w: box.w }), y: base(0) + 56, tone: 'ink', text, size: 13 },
  ]
}
export const ranker = ({ list, k }: Rank) => sorter(list, 1, ['Comparisons', 'Writes'], () => ({ k }))
