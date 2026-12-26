import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, lomuto, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k

  function sort(lo: number, hi: number) {
    if (lo < hi) {
      const p = lomuto(k, lo, hi, { pivot: 7, compare: 10, swap: 11, place: 13 })
      sort(lo, p - 1)
      sort(p + 1, hi)
    } else if (lo === hi) {
      s.part = between(lo, hi)
      s.done.add(a[lo])
      k.step(1, `Only ${a[lo].v} is left in this part, so it is already in its final place.`)
    }
  }

  k.step(0, `Here are ${a.length} numbers to sort. Quick sort picks one number, the pivot, and splits the rest around it.`)
  sort(0, a.length - 1)
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'quick-sort-lomuto-partition',
  title: 'Quick sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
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
