import type { Topic } from '../../engine/types.ts'
import { type BarsState, drawBars } from '../../engine/bars.ts'
import { pickInt } from '../../engine/random.ts'
import { between, lomuto, sorter, START } from '../../engine/sorter.ts'

/** The page is built before anyone opens it, so its first run has to choose the same pivots every time. */
function fixed() {
  let seed = 11
  return () => (seed = (seed * 48271) % 2147483647) / 2147483647
}

function run(values: number[]) {
  const rnd = values === START ? fixed() : Math.random
  const k = sorter(values)
  const { a, s } = k

  function sort(lo: number, hi: number) {
    if (lo < hi) {
      const r = pickInt(lo, hi, rnd)
      s.part = between(lo, hi)
      s.focus = a[r]
      k.step(2, `Choose a position at random from ${lo + 1} to ${hi + 1}. This time it is ${r + 1}, which holds ${a[r].v}.`)
      const other = a[hi].v
      k.step(3, r === hi ? `${other} is already the last number, so it stays there.` : `Swap ${a[r].v} with ${other}, so the chosen number comes last and becomes the pivot.`, k.swap(r, hi))
      const p = lomuto(k, lo, hi, { pivot: 9, compare: 12, swap: 13, place: 15 })
      sort(lo, p - 1)
      sort(p + 1, hi)
    } else if (lo === hi) {
      s.part = between(lo, hi)
      s.done.add(a[lo])
      k.step(1, `Only ${a[lo].v} is left in this part, so it is already in its final place.`)
    }
  }

  k.step(0, `Here are ${a.length} numbers to sort. This quick sort chooses each pivot at random, so no particular list is always slow.`)
  sort(0, a.length - 1)
  return k.finish()
}

const topic: Topic<number[], BarsState> = {
  slug: 'randomized-quick-sort',
  title: 'Randomized quick sort',
  input: { kind: 'numbers', min: 2, max: 40, phoneMax: 20 },
  start: START,
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Not in this part']],
  pseudo: [
    'randomQuickSort(a, low, high)',
    '  if low < high',
    '    r = a random position, low to high',
    '    swap a[r] and a[high]',
    '    p = partition(a, low, high)',
    '    randomQuickSort(a, low, p - 1)',
    '    randomQuickSort(a, p + 1, high)',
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
  tap: input => input.slice(),
  tapHint: 'Tap the picture to sort the same numbers with new random pivots.',
}
export default topic
