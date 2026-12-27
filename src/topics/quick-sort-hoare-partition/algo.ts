import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k

  function partition(lo: number, hi: number) {
    const p = a[Math.floor((lo + hi) / 2)]
    let i = lo - 1
    let j = hi + 1
    const show = () => {
      s.marks = i === j ? [{ text: 'i, j', slot: i }] : [...(i < lo ? [] : [{ text: 'i', slot: i }]), ...(j > hi ? [] : [{ text: 'j', slot: j }])]
      s.spans = [
        ...(i > lo ? [{ id: 'small', text: `${p.v} or less`, from: lo, to: i - 1, lane: 0 as const }] : []),
        ...(j < hi && j >= i ? [{ id: 'large', text: `${p.v} or more`, from: j + 1, to: hi, lane: 0 as const }] : []),
      ]
    }
    s.part = between(lo, hi)
    s.focus = p
    show()
    k.step(7, `Take the middle number of this part, ${p.v}, as the pivot. Search from both ends for numbers on the wrong side.`)
    for (;;) {
      for (;;) {
        const { v } = a[++i]
        show()
        k.compare(10, a[i] === p ? `i has reached the pivot itself, ${v}, so it stops here.` : v < p.v ? `Is ${v} less than ${p.v}? Yes, so it is on the correct side. Move i on.` : `Is ${v} less than ${p.v}? No, so i stops here.`, a[i])
        if (v >= p.v) break
      }
      for (;;) {
        const { v } = a[--j]
        show()
        k.compare(11, a[j] === p ? `j has reached the pivot itself, ${v}, so it stops here.` : v > p.v ? `Is ${v} more than ${p.v}? Yes, so it is on the correct side. Move j on.` : `Is ${v} more than ${p.v}? No, so j stops here.`, a[j])
        if (v <= p.v) break
      }
      if (i >= j) {
        k.step(12, `i and j have met. Everything up to position ${j + 1} is less than or equal to ${p.v}, and everything after it is greater than or equal to ${p.v}. Sort each side on its own.`)
        s.marks = s.spans = []
        s.focus = undefined
        return j
      }
      const [x, y] = [a[i].v, a[j].v]
      k.step(13, `${x} and ${y} have both stopped, so swap them. Now each is on the correct side.`, k.swap(i, j))
    }
  }

  function sort(lo: number, hi: number) {
    if (lo < hi) {
      const p = partition(lo, hi)
      sort(lo, p)
      sort(p + 1, hi)
    } else {
      s.part = between(lo, hi)
      s.done.add(a[lo])
      k.step(1, `Only ${a[lo].v} is left in this part, so it is in its final place.`)
    }
  }

  k.step(0, `Here are ${a.length} numbers to sort. This quick sort searches from both ends at once, so it needs fewer swaps.`)
  sort(0, a.length - 1)
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'quick-sort-hoare-partition',
  title: 'Quick sort, Hoare partition',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'quickSort(a, low, high)',
    '  if low < high',
    '    p = partition(a, low, high)',
    '    quickSort(a, low, p)',
    '    quickSort(a, p + 1, high)',
    '',
    'partition(a, low, high)',
    '  pivot = the middle number of a[low..high]',
    '  i = low - 1, j = high + 1',
    '  repeat',
    '    move i right until a[i] >= pivot',
    '    move j left until a[j] <= pivot',
    '    if i >= j, return j',
    '    swap a[i] and a[j]',
  ],
  run,
  draw: drawBars,
}
export default topic
