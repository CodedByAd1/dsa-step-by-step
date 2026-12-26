import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  let low = 0
  let high = a.length - 1
  let swapped = true
  const check = (j: number, line: number) => {
    const [x, y] = [a[j], a[j + 1]]
    k.compare(line, x.v > y.v ? `Is ${x.v} larger than ${y.v}? Yes, so this pair is in the wrong order.` : `Is ${x.v} larger than ${y.v}? No, so this pair can stay.`, x, y)
    if (x.v <= y.v) return
    swapped = true
    k.step(line + 1, line === 5 ? `Swap ${x.v} and ${y.v}. The larger number moves one place right.` : `Swap ${x.v} and ${y.v}. The smaller number moves one place left.`, k.swap(j, j + 1))
  }

  k.step(0, `Here are ${a.length} numbers to sort. Cocktail sort is bubble sort that goes right, then left, then right again.`)
  while (low < high && swapped) {
    swapped = false
    s.part = between(low, high)
    for (let j = low; j < high; j++) {
      s.marks = [{ text: 'j', slot: j }]
      check(j, 5)
    }
    s.marks = []
    s.done.add(a[high])
    k.step(7, `${a[high].v} is the largest number left, and it has reached its final place on the right. Now turn round.`)
    high--
    for (let j = high; j > low; j--) {
      s.marks = [{ text: 'j', slot: j }]
      check(j - 1, 9)
    }
    s.marks = []
    s.done.add(a[low])
    k.step(12, swapped
      ? `${a[low].v} is the smallest number left, and it has reached its final place on the left.${high - low > 1 ? ' This round made swaps, so go again.' : ''}`
      : 'This round made no swaps, so every pair is in order and we can stop early.')
    low++
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'cocktail-sort',
  title: 'Cocktail sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place']],
  pseudo: [
    'cocktailSort(a)',
    '  low = 0, high = n - 1',
    '  while low < high',
    '    swapped = no',
    '    for j = low to high - 1',
    '      if a[j] > a[j + 1]',
    '        swap a[j] and a[j + 1], swapped = yes',
    '    high = high - 1',
    '    for j = high down to low + 1',
    '      if a[j - 1] > a[j]',
    '        swap a[j - 1] and a[j], swapped = yes',
    '    low = low + 1',
    '    if swapped = no, return',
  ],
  run,
  draw: drawBars,
}
export default topic
