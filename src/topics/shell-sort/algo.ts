import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { insert, sorter, START } from '../../engine/sorter.ts'

function run(values: number[]) {
  const k = sorter(values)
  const { a, s } = k
  const n = a.length
  k.step(0, `Here are ${n} numbers to sort. Shell sort is insertion sort that first compares numbers far apart, so small ones reach the front in a few long jumps.`)
  for (let gap = Math.floor(n / 2); gap > 0; gap = Math.floor(gap / 2)) {
    s.part = () => true
    s.spans = [{ id: 'gap', text: `gap ${gap}`, from: 0, to: gap, lane: 0 }]
    k.step(gap === Math.floor(n / 2) ? 1 : 10, gap === 1
      ? 'The gap is 1, so this last round is plain insertion sort. The earlier rounds made it easy, because no number has far to go.'
      : `The gap is ${gap}, so compare numbers that are ${gap} places apart.`)
    for (let i = gap; i < n; i++) {
      s.part = slot => slot <= i && (i - slot) % gap === 0
      s.spans = [{ id: 'gap', text: `gap ${gap}`, from: i - gap, to: i, lane: 0 }]
      insert(k, a, i, 0, gap, { take: 4, compare: 6, shift: 7, drop: 9 })
    }
  }
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'shell-sort',
  title: 'Shell sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['focus', 'Taken out'], ['look', 'Being compared'], ['move', 'Just moved'], ['done', 'In its final place'], ['dim', 'Not in this group']],
  pseudo: [
    'shellSort(a)',
    '  gap = n / 2, rounded down',
    '  while gap > 0',
    '    for i = gap to n - 1',
    '      key = a[i]',
    '      j = i',
    '      while j >= gap and a[j - gap] > key',
    '        a[j] = a[j - gap]',
    '        j = j - gap',
    '      a[j] = key',
    '    gap = gap / 2, rounded down',
  ],
  run,
  draw: drawBars,
}
export default topic
