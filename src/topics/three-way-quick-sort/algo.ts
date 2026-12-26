import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, sorter } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k

  function sort(lo: number, hi: number) {
    if (lo > hi) return
    s.part = between(lo, hi)
    if (lo === hi) {
      s.done.add(a[lo])
      k.step(1, `Only ${a[lo].v} is left in this part, so it is already in its final place.`)
      return
    }
    const p = a[lo].v
    let lt = lo
    let gt = hi
    let i = lo + 1
    const show = () => {
      s.focus = a[lt]
      s.marks = i > gt ? [] : i === gt ? [{ text: 'i, gt', slot: i }] : [{ text: 'i', slot: i }, { text: 'gt', slot: gt }]
      s.spans = [
        ...(lt > lo ? [{ id: 'less', text: 'less', from: lo, to: lt - 1, lane: 0 as const }] : []),
        { id: 'equal', text: 'equal', from: lt, to: i - 1, lane: 0 },
        ...(gt < hi ? [{ id: 'more', text: 'more', from: gt + 1, to: hi, lane: 0 as const }] : []),
      ]
    }
    show()
    k.step(2, `Take the first number of this part, ${p}, as the pivot. We will make three groups: less than ${p}, equal to ${p}, and more than ${p}.`)
    while (i <= gt) {
      const x = a[i]
      show()
      k.compare(6, x.v < p ? `Is ${x.v} less than ${p}? Yes, so it belongs on the left.` : `Is ${x.v} less than ${p}? No, so check whether it is more.`, x)
      if (x.v < p) {
        const now = k.swap(lt++, i++)
        show()
        k.step(7, `Swap ${x.v} with the first ${p}. The “less” group grows by one.`, now)
        continue
      }
      k.compare(9, x.v > p ? `Is ${x.v} more than ${p}? Yes, so it belongs on the right.` : `Is ${x.v} more than ${p}? No, they are equal, so it stays in the middle.`, x)
      if (x.v > p) {
        const other = a[gt].v
        const same = i === gt
        const now = k.swap(i, gt--)
        show()
        k.step(10, same ? `${x.v} is already next to the “more” group, so the swap changes nothing.` : `Swap ${x.v} with ${other}. The “more” group grows by one, and ${other} is checked next.`, now)
      } else i++
    }
    for (let q = lt; q <= gt; q++) s.done.add(a[q])
    s.focus = undefined
    s.marks = s.spans = []
    k.step(14, lt === gt ? `Everything is in its group, so ${p} is in its final place.` : `Everything is in its group. All ${gt - lt + 1} copies of ${p} are in their final places at once.`)
    sort(lo, lt - 1)
    sort(gt + 1, hi)
  }

  k.step(0, `Here are ${a.length} numbers to sort. This quick sort puts numbers equal to the pivot in the middle, so it never sorts them again.`)
  sort(0, a.length - 1)
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'three-way-quick-sort',
  title: 'Three-way quick sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: [35, 60, 15, 35, 90, 15, 60, 35, 15, 90, 35, 60],
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'quickSort(a, low, high)',
    '  if low >= high, return',
    '  pivot = a[low]',
    '  lt = low, gt = high',
    '  i = low + 1',
    '  while i <= gt',
    '    if a[i] < pivot',
    '      swap a[lt] and a[i]',
    '      lt = lt + 1, i = i + 1',
    '    else if a[i] > pivot',
    '      swap a[i] and a[gt]',
    '      gt = gt - 1',
    '    else',
    '      i = i + 1',
    '  quickSort(a, low, lt - 1)',
    '  quickSort(a, gt + 1, high)',
  ],
  run,
  draw: drawBars,
}
export default topic
