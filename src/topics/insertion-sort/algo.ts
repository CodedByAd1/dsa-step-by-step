import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { between, insert, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  s.part = between(0, 0)
  s.spans = [{ id: 'sorted', text: 'sorted part', from: 0, to: 0, lane: 0 }]
  k.step(0, `Here are ${a.length} numbers to sort. The first one, ${a[0].v}, is a sorted part of one number. The others join it one at a time.`)
  for (let i = 1; i < a.length; i++) {
    s.part = between(0, i)
    s.spans = [{ id: 'sorted', text: 'sorted part', from: 0, to: i, lane: 0 }]
    insert(k, a, i, 0, 1, { take: 2, compare: 4, shift: 5, drop: 7 })
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'insertion-sort',
  title: 'Insertion sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['focus', 'Taken out'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not reached yet']],
  pseudo: [
    'insertionSort(a)',
    '  for i = 1 to n - 1',
    '    key = a[i]',
    '    j = i - 1',
    '    while j >= 0 and a[j] > key',
    '      a[j + 1] = a[j]',
    '      j = j - 1',
    '    a[j + 1] = key',
  ],
  run,
  draw: drawBars,
}
export default topic
