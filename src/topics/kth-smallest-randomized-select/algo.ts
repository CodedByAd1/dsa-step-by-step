import type { Topic } from '../../engine/types.ts'
import { drawRank, RANK, type Rank, ranker, ranking, type RankState } from '../../engine/hunt.ts'
import { fixed, pickInt } from '../../engine/random.ts'
import { nth, plural } from '../../engine/record.ts'
import { between, lomuto } from '../../engine/sorter.ts'

function run(input: Rank) {
  const rnd = input === START ? fixed(40595) : Math.random
  const m = ranker(input)
  const { a, s, counts } = m
  const { k } = input
  let [lo, hi] = [0, a.length - 1]
  m.step(0, `Find the ${nth(k)} smallest of ${a.length} numbers. This is quickselect with a pivot chosen at random, so no particular list is always slow.`)
  while (lo < hi) {
    const r = pickInt(lo, hi, rnd)
    s.part = between(lo, hi)
    s.focus = a[r]
    m.step(2, `Choose a position at random from ${lo + 1} to ${hi + 1}. This time it is ${r + 1}, which holds ${a[r].v}.`)
    const other = a[hi].v
    m.step(3, r === hi ? `${other} is already the last number, so it stays there.` : `Swap ${a[r].v} with ${other}, so the chosen number comes last and becomes the pivot.`, m.swap(r, hi))
    const p = lomuto(m, lo, hi, { pivot: 10, compare: 12, swap: 13, place: 14 })
    if (p === k - 1) break
    const left = k - 1 < p
    const gone = left ? hi - p + 1 : p - lo + 1
    if (left) hi = p - 1
    else lo = p + 1
    s.part = between(lo, hi)
    m.step(left ? 6 : 7, `${a[p].v} is at position ${p + 1}, and we want position ${k}. So go on in the ${left ? 'left' : 'right'} part only. ${plural(gone, 'number')} will never be looked at again.`)
  }
  s.part = () => false
  s.done.clear()
  s.done.add(a[k - 1])
  m.step(lo < hi ? 5 : 1, `${a[k - 1].v} is at position ${k}, so it is the ${nth(k)} smallest number. It took ${plural(counts.Comparisons, 'comparison')} this time.`)
  return m.frames
}

/** Sorted numbers, the worst case when the last number is always the pivot. */
const START: Rank = { list: [8, 12, 17, 25, 34, 38, 42, 53, 60, 68, 76, 91], k: 4 }

const topic: Topic<Rank, RankState> = {
  slug: 'kth-smallest-randomized-select',
  title: 'Kth smallest: randomized select',
  ...ranking,
  start: START,
  legend: [['focus', 'Pivot'], ['look', 'Being compared'], ['move', 'Just swapped'], ['done', 'In its final place'], ['dim', 'Ruled out']],
  pseudo: [
    'randomSelect(a, low, high, k)',
    '  if low = high, return a[low]',
    '  r = a random position, low to high',
    '  swap a[r] and a[high]',
    '  p = partition(a, low, high)',
    '  if p = k, return a[p]',
    '  if k < p, randomSelect(a, low, p - 1, k)',
    '  else randomSelect(a, p + 1, high, k)',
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
  tap: input => ({ ...input }),
  tapHint: 'Tap the picture for new pivots.',
}
export default topic
