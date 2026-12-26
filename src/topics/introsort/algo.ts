import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { plural } from '../../engine/record.ts'
import { between, insert, lomuto, siftDown, sorter } from '../../engine/sorter.ts'

/** Real libraries use about 16. A small number shows every stage with a short list. */
const SMALL = 4

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  const n = a.length
  const name = (text: string, from: number, to: number) => (s.spans = [{ id: 'stage', text, from, to, lane: 0 }])

  function heapSort(lo: number, hi: number) {
    const line = { child: 4, compare: 4, swap: 4 }
    name('heap', lo, hi)
    k.step(4, `Too many poor splits: the limit is 0 and ${hi - lo + 1} numbers are left. Switch to heap sort, which is never slow.`)
    for (let i = lo + Math.floor((hi - lo + 1) / 2) - 1; i >= lo; i--) siftDown(k, i, hi, lo, line)
    for (let end = hi; end > lo; end--) {
      const top = a[lo]
      const now = k.swap(lo, end)
      s.done.add(top)
      name('heap', lo, end - 1)
      k.step(4, `The top of the heap, ${top.v}, is the largest number in it. Swap it to the end of the heap, its final place.`, now)
      if (end - 1 > lo) siftDown(k, lo, end - 1, lo, line)
    }
    s.done.add(a[lo])
    s.spans = []
  }

  function sort(lo: number, hi: number, limit: number) {
    if (lo > hi) return
    s.part = between(lo, hi)
    if (hi - lo < SMALL) {
      if (hi > lo) name('insertion sort', lo, hi)
      k.step(2, hi > lo ? `Only ${hi - lo + 1} numbers are left in this part. Insertion sort is fastest for a few numbers.` : `Only ${a[lo].v} is left in this part, so it is already in its final place.`)
      for (let i = lo + 1; i <= hi; i++) insert(k, a, i, lo, 1, { take: 2, compare: 2, shift: 2, drop: 2 })
      for (let i = lo; i <= hi; i++) s.done.add(a[i])
      s.spans = []
    } else if (limit === 0) heapSort(lo, hi)
    else {
      k.step(6, `This part has ${hi - lo + 1} numbers, and ${plural(limit, 'more split')} ${limit === 1 ? 'is' : 'are'} allowed. Split it like quick sort.`)
      const p = lomuto(k, lo, hi, { pivot: 6, compare: 6, swap: 6, place: 6 })
      sort(lo, p - 1, limit - 1)
      sort(p + 1, hi, limit - 1)
    }
  }

  const limit = 2 * Math.floor(Math.log2(n))
  k.step(0, `Here are ${n} numbers to sort. Introsort starts as quick sort and counts how deep it goes. The limit here is 2 × log₂ ${n}, rounded down to ${limit}.`)
  sort(0, n - 1, limit)
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'introsort',
  title: 'Introsort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  // The first split is good, the next five are as bad as they can be, so all three methods get used.
  start: [21, 9, 14, 96, 47, 33, 58, 29, 52, 38, 64, 71, 80, 88, 25],
  legend: [['focus', 'Pivot, or number being placed'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'introSort(a, low, high, limit)',
    '  if this part has 4 numbers or fewer',
    '    insertionSort(a, low, high)',
    '  else if limit = 0',
    '    heapSort(a, low, high)',
    '  else',
    '    p = partition(a, low, high)',
    '    introSort(a, low, p - 1, limit - 1)',
    '    introSort(a, p + 1, high, limit - 1)',
  ],
  run,
  draw: drawBars,
}
export default topic
