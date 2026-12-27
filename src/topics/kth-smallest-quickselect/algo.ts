import type { Topic } from '../../engine/types.ts'
import { drawRank, RANK, type Rank, ranker, ranking, type RankState } from '../../engine/hunt.ts'
import { nth, plural } from '../../engine/record.ts'
import { lomuto } from '../../engine/sorter.ts'

function run(input: Rank) {
  const m = ranker(input)
  const { a, s, counts } = m
  const { k } = input
  let [lo, hi] = [0, a.length - 1]
  m.step(0, `Find the ${nth(k)} smallest of ${a.length} numbers. In sorted order it would be at position ${k}, but there is no need to sort everything.`)
  while (lo < hi) {
    const p = lomuto(m, lo, hi, { pivot: 8, compare: 10, swap: 11, place: 12 })
    if (p === k - 1) break
    const left = k - 1 < p
    const gone = left ? hi - p + 1 : p - lo + 1
    if (left) hi = p - 1
    else lo = p + 1
    const [f, t] = [lo, hi]
    s.part = slot => slot >= f && slot <= t
    m.step(left ? 4 : 5, `${a[p].v} is at position ${p + 1}, and we want position ${k}. So go on in the ${left ? 'left' : 'right'} part only. ${plural(gone, 'number')} will never be looked at again.`)
  }
  s.part = () => false
  s.done.clear()
  s.done.add(a[k - 1])
  m.step(lo < hi ? 3 : 1, `${a[k - 1].v} is at position ${k}, so it is the ${nth(k)} smallest number. It took ${plural(counts.Comparisons, 'comparison')}, and the other numbers are still not sorted.`)
  return m.frames
}

const topic: Topic<Rank, RankState> = {
  slug: 'kth-smallest-quickselect',
  title: 'Kth smallest: quickselect',
  ...ranking,
  start: RANK,
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Ruled out']],
  pseudo: [
    'quickselect(a, low, high, k)',
    '  if low = high, return a[low]',
    '  p = partition(a, low, high)',
    '  if p = k, return a[p]',
    '  if k < p, quickselect(a, low, p - 1, k)',
    '  else quickselect(a, p + 1, high, k)',
    '',
    'partition(a, low, high)',
    '  pivot = a[high], i = low',
    '  for j = low to high - 1',
    '    if a[j] <= pivot',
    '      swap a[i] and a[j], i = i + 1',
    '  swap a[i] and a[high], return i',
  ],
  run,
  draw: drawRank,
}
export default topic
