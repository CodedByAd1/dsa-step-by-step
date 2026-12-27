import type { Bar, BarsState, Lane } from './bars.ts'
import { plural, recorder } from './record.ts'

export interface Item { id: number; v: number }

/** The numbers every sorting topic starts with, unless another list shows its idea better. */
export const START = [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38]
export const between = (low: number, high: number) => (slot: number) => slot >= low && slot <= high

/**
 * What every sorting topic shares: where each number is, its colour, and a count of the work.
 * `extra` adds whatever else the picture needs.
 */
export function sorter<X extends object = {}>(values: number[], lanes: BarsState['lanes'] = 1, names = ['Comparisons', 'Writes'], extra = () => ({}) as X) {
  const a: Item[] = values.map((v, id) => ({ id, v }))
  /** The list is the first row. A number that has moved elsewhere leaves a hole. */
  const rows: (Item | undefined)[][] = [a, [], []]
  const bins: Item[][] = []
  const s = {
    /** Slots being worked on. The rest are dimmed. */
    part: (_slot: number): boolean => true,
    focus: undefined as Item | undefined,
    held: undefined as Item | undefined,
    done: new Set<Item>(),
    marks: [] as BarsState['marks'],
    spans: [] as BarsState['spans'],
  }
  let look: Item[] = []
  let move: Item[] = []

  const rec = recorder(names, (): BarsState & X => {
    const bars: Bar[] = []
    const add = (b: Item | undefined, slot: number, lane: Lane) => b && bars.push({
      id: b.id,
      v: b.v,
      slot,
      lane,
      tone: move.includes(b) ? 'move' : b === s.focus ? 'focus' : look.includes(b) ? 'look' : s.done.has(b) ? 'done' : lane || s.part(slot) ? 'idle' : 'dim',
      up: b === s.held || undefined,
    })
    rows.forEach((row, lane) => row.forEach((b, slot) => add(b, slot, lane as Lane)))
    bins.forEach((bin, i) => bin.forEach((b, row) => add(b, i * 100 + row, 2)))
    bars.sort((p, q) => p.id - q.id)
    return { lanes, bars, marks: s.marks, spans: s.spans, ...extra() }
  })

  const k = {
    a, rows, bins, s, counts: rec.counts, frames: rec.frames,
    /** The colours in `now` last for this step only. */
    step(line: number, note: string, now: { look?: Item[]; move?: Item[] } = {}) {
      look = now.look ?? []
      move = now.move ?? []
      rec.step(line, note)
    },
    compare(line: number, note: string, ...items: Item[]) {
      rec.counts.Comparisons++
      k.step(line, note, { look: items })
    },
    swap(p: number, q: number) {
      ;[a[p], a[q]] = [a[q], a[p]]
      rec.counts.Writes += 2
      return { move: [a[p], a[q]] }
    },
    finish(note = `Sorted. It took ${plural(rec.counts.Comparisons, 'comparison')} and ${plural(rec.counts.Writes, 'write')}.`) {
      s.focus = undefined
      s.marks = s.spans = []
      s.part = () => true
      for (const row of rows) for (const b of row) if (b) s.done.add(b)
      k.step(0, note)
      return rec.frames
    },
  }
  return k
}
export type Sorter = ReturnType<typeof sorter<object>>

/** Splits a[lo..hi] around its last number and returns where that number ends up. */
export function lomuto(k: Sorter, lo: number, hi: number, line: { pivot: number; compare: number; swap: number; place: number }) {
  const { a, s } = k
  const p = a[hi]
  let i = lo
  const show = (j: number) => {
    s.marks = i === j ? [{ text: 'i, j', slot: i }] : [{ text: 'i', slot: i }, ...(j < 0 ? [] : [{ text: 'j', slot: j }])]
    s.spans = j < 0 ? [] : [
      ...(i > lo ? [{ id: 'small', text: 'small side', from: lo, to: i - 1, lane: 0 as const }] : []),
      ...(j > i ? [{ id: 'large', text: 'large side', from: i, to: j - 1, lane: 0 as const }] : []),
    ]
  }
  s.part = between(lo, hi)
  s.focus = p
  show(-1)
  k.step(line.pivot, `Take the last number of this part, ${p.v}, as the pivot. We will split the other ${plural(hi - lo, 'number')} around it.`)
  for (let j = lo; j < hi; j++) {
    const { v } = a[j]
    const small = v <= p.v
    show(j)
    k.compare(line.compare, small ? `Is ${v} less than or equal to ${p.v}? Yes, so it belongs on the small side.` : `Is ${v} less than or equal to ${p.v}? No, so it stays on the large side.`, a[j])
    if (small) {
      const other = a[i].v
      const now = k.swap(i, j)
      const at = i++
      show(j)
      k.step(line.swap, at === j ? `${v} is already next to the small side, so the swap changes nothing.` : `Swap ${v} with ${other}. The small side now ends at position ${at + 1}.`, now)
    }
  }
  const other = a[i].v
  const now = k.swap(i, hi)
  s.marks = s.spans = []
  s.done.add(p)
  k.step(line.place, i === hi
    ? `Every number was less than or equal to ${p.v}, so the pivot stays where it is. This is its final place.`
    : `Swap the pivot ${p.v} with ${other}. Smaller numbers are on its left, larger ones on its right, so ${p.v} is in its final place.`, now)
  s.focus = undefined
  return i
}

/** One round of insertion sort: takes list[i] out, moves larger numbers up, and puts it in the gap they leave. */
export function insert(k: Sorter, list: Item[], i: number, first: number, gap: number, line: { take: number; compare: number; shift: number; drop: number }, [back, on] = ['left', 'right']) {
  const { s } = k
  const key = list[i]
  const far = gap === 1 ? 'one place' : `${gap} places`
  let j = i
  s.focus = s.held = key
  k.step(line.take, `Take ${key.v} out and look ${back} for the place where it belongs.`)
  while (j - gap >= first) {
    const other = list[j - gap]
    const larger = other.v > key.v
    k.compare(line.compare, larger ? `Is ${other.v} larger than ${key.v}? Yes, so it has to make room.` : `Is ${other.v} larger than ${key.v}? No, so ${key.v} belongs right after it.`, other)
    if (!larger) break
    list[j] = other
    list[j - gap] = key
    j -= gap
    k.counts.Writes++
    k.step(line.shift, `Move ${other.v} ${far} ${on}. The gap for ${key.v} moves ${back}.`, { move: [other] })
  }
  k.counts.Writes++
  s.held = undefined
  k.step(line.drop, j === i ? `${key.v} was in the right place already, so it goes back there.`
    : j - gap < first ? `There is nothing left to compare, so ${key.v} goes first.`
    : `Put ${key.v} in the gap.`, { move: [key] })
  s.focus = undefined
}

/** Moves a[root] down until its children are no larger. The heap fills a[base..end]. */
export function siftDown(k: Sorter, root: number, end: number, base: number, line: { child: number; compare: number; swap: number }) {
  const { a, s } = k
  const key = a[root]
  let at = root
  s.focus = key
  for (;;) {
    let child = base + 2 * (at - base) + 1
    if (child > end) break
    if (child < end) {
      const [x, y] = [a[child], a[child + 1]]
      k.compare(line.child, `${key.v} has two children, ${x.v} and ${y.v}. ${x.v === y.v ? 'They are equal, so take the left one.' : `The larger one is ${Math.max(x.v, y.v)}.`}`, x, y)
      if (y.v > x.v) child++
    }
    const { v } = a[child]
    k.compare(line.compare, v > key.v ? `Is ${v} larger than its parent ${key.v}? Yes, so they must trade places.` : `Is ${v} larger than its parent ${key.v}? No, so ${key.v} can stay here.`, a[child])
    if (v <= key.v) break
    k.step(line.swap, `Swap ${key.v} and ${v}. The larger number goes up and ${key.v} goes one level down.`, k.swap(at, child))
    at = child
  }
  s.focus = undefined
}
