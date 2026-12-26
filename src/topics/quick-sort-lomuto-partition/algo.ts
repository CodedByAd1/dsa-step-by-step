import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { plural, recorder } from '../../engine/record.ts'

function run(values: number[]) {
  const a = values.map((v, id) => ({ id, v }))
  const done = new Set<number>()
  let low = 0
  let high = a.length - 1
  let i = -1
  let j = -1
  let pivot = -1
  let look: number[] = []
  let move: number[] = []

  const rec = recorder(['Comparisons', 'Writes'], (): BarsState => ({
    lanes: 1,
    bars: a
      .map((b, slot) => ({
        id: b.id,
        v: b.v,
        slot,
        lane: 0 as const,
        tone: move.includes(b.id) ? 'move' as const
          : b.id === pivot ? 'focus' as const
          : look.includes(b.id) ? 'look' as const
          : done.has(b.id) ? 'done' as const
          : slot >= low && slot <= high ? 'idle' as const : 'dim' as const,
      }))
      .sort((p, q) => p.id - q.id),
    marks: i < 0 ? [] : i === j ? [{ text: 'i, j', slot: i }] : [{ text: 'i', slot: i }, ...(j < 0 ? [] : [{ text: 'j', slot: j }])],
    spans: i < 0 || j < 0 ? [] : [
      ...(i > low ? [{ id: 'small', text: 'small side', from: low, to: i - 1, lane: 0 as const }] : []),
      ...(j > i ? [{ id: 'large', text: 'large side', from: i, to: j - 1, lane: 0 as const }] : []),
    ],
  }))

  function swap(p: number, q: number) {
    ;[a[p], a[q]] = [a[q], a[p]]
    rec.counts.Writes += 2
    move = [a[p].id, a[q].id]
    look = []
  }

  function partition(lo: number, hi: number) {
    low = lo
    high = hi
    const p = a[hi]
    pivot = p.id
    i = lo
    j = -1
    look = move = []
    rec.step(7, `Take the last number of this part, ${p.v}, as the pivot. We will split the other ${plural(hi - lo, 'number')} around it.`)
    for (j = lo; j < hi; j++) {
      const v = a[j].v
      look = [a[j].id]
      move = []
      rec.counts.Comparisons++
      const small = v <= p.v
      rec.step(10, small ? `Is ${v} at most ${p.v}? Yes, so it belongs on the small side.` : `Is ${v} at most ${p.v}? No, so it stays on the large side.`)
      if (small) {
        const other = a[i].v
        const same = i === j
        swap(i, j)
        const at = i++
        rec.step(11, same ? `${v} is already next to the small side, so the swap changes nothing.` : `Swap ${v} with ${other}. The small side now ends at position ${at + 1}.`)
      }
    }
    const other = a[i].v
    const same = i === hi
    swap(i, hi)
    j = -1
    const at = i
    i = -1
    done.add(p.id)
    rec.step(13, same
      ? `Every number was at most ${p.v}, so the pivot stays where it is. This is its final place.`
      : `Swap the pivot ${p.v} with ${other}. Smaller numbers are on its left, larger ones on its right, so ${p.v} is in its final place.`)
    pivot = -1
    move = []
    return at
  }

  function sort(lo: number, hi: number) {
    if (lo < hi) {
      const p = partition(lo, hi)
      sort(lo, p - 1)
      sort(p + 1, hi)
    } else if (lo === hi) {
      low = lo
      high = hi
      done.add(a[lo].id)
      look = [] 
      rec.step(1, `Only ${a[lo].v} is left in this part, so it is already in its final place.`)
    }
  }

  rec.step(0, `Here are ${a.length} numbers to sort. Quick sort picks one number, the pivot, and splits the rest around it.`)
  sort(0, a.length - 1)
  low = 0
  high = a.length - 1
  rec.step(0, `Sorted. It took ${plural(rec.counts.Comparisons, 'comparison')} and ${plural(rec.counts.Writes, 'write')}.`)
  return rec.frames
}

const topic: Topic<number[], BarsState> = {
  slug: 'quick-sort-lomuto-partition',
  title: 'Quick sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38],
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'quickSort(a, low, high)',
    '  if low < high',
    '    p = partition(a, low, high)',
    '    quickSort(a, low, p - 1)',
    '    quickSort(a, p + 1, high)',
    '',
    'partition(a, low, high)',
    '  pivot = a[high]',
    '  i = low',
    '  for j = low to high - 1',
    '    if a[j] <= pivot',
    '      swap a[i] and a[j]',
    '      i = i + 1',
    '  swap a[i] and a[high]',
    '  return i',
  ],
  run,
  draw: drawBars,
}
export default topic
