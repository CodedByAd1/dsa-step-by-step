import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  const n = a.length
  k.step(0, `Here are ${n} numbers to sort. Selection sort finds the smallest number, puts it first, and repeats with the rest.`)
  for (let i = 0; i < n - 1; i++) {
    let smallest = i
    s.part = between(i, n - 1)
    s.marks = [{ text: 'i', slot: i }]
    s.focus = a[i]
    k.step(2, `Fill position ${i + 1} next. To begin with, call ${a[i].v} the smallest.`)
    for (let j = i + 1; j < n; j++) {
      const [x, best] = [a[j], a[smallest]]
      s.focus = best
      k.compare(4, x.v < best.v ? `Is ${x.v} smaller than ${best.v}? Yes, so ${x.v} is the smallest so far.` : `Is ${x.v} smaller than ${best.v}? No, so ${best.v} is still the smallest.`, x)
      if (x.v < best.v) smallest = j
    }
    const [first, best] = [a[i].v, a[smallest]]
    const now = k.swap(i, smallest)
    s.focus = undefined
    s.done.add(best)
    k.step(6, smallest === i ? `${best.v} is the smallest number left, and it is already in position ${i + 1}.` : `${best.v} is the smallest number left. Swap it with ${first}, so it is in its final place.`, now)
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'selection-sort',
  title: 'Selection sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['focus', 'Smallest so far'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place']],
  pseudo: [
    'selectionSort(a)',
    '  for i = 0 to n - 2',
    '    smallest = i',
    '    for j = i + 1 to n - 1',
    '      if a[j] < a[smallest]',
    '        smallest = j',
    '    swap a[i] and a[smallest]',
  ],
  run,
  draw: drawBars,
}
export default topic
