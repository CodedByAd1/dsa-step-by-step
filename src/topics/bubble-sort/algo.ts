import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  k.step(0, `Here are ${a.length} numbers to sort. Bubble sort compares neighbours and swaps each pair that is in the wrong order.`)
  for (let end = a.length - 1; end > 0; end--) {
    let swapped = false
    s.part = between(0, end)
    for (let j = 0; j < end; j++) {
      const [x, y] = [a[j], a[j + 1]]
      s.marks = [{ text: 'j', slot: j }]
      k.compare(4, x.v > y.v ? `Is ${x.v} larger than ${y.v}? Yes, so this pair is in the wrong order.` : `Is ${x.v} larger than ${y.v}? No, so this pair can stay.`, x, y)
      if (x.v > y.v) {
        k.step(5, `Swap ${x.v} and ${y.v}. The larger number moves one place right.`, k.swap(j, j + 1))
        swapped = true
      }
    }
    s.marks = []
    if (!swapped) {
      k.step(7, 'This pass made no swaps, so every pair is in order and we can stop early.')
      break
    }
    s.done.add(a[end])
    k.step(7, `The largest number left, ${a[end].v}, has reached its final place. ${end > 1 ? 'This pass made swaps, so check again.' : 'Only one number is left, so that one is in place too.'}`)
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'bubble-sort',
  title: 'Bubble sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place']],
  pseudo: [
    'bubbleSort(a)',
    '  for end = n - 1 down to 1',
    '    swapped = no',
    '    for j = 0 to end - 1',
    '      if a[j] > a[j + 1]',
    '        swap a[j] and a[j + 1]',
    '        swapped = yes',
    '    if swapped = no, return',
  ],
  run,
  draw: drawBars,
}
export default topic
