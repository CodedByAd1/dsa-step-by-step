import type { Topic } from '../../engine/types.ts'
import { halve, type Hunt, hunter, huntLegend, hunting, type HuntState, SORTED } from '../../engine/hunt.ts'

function run(input: Hunt) {
  const h = hunter(input)
  h.step(0, `Look for ${h.goal} in ${h.n} numbers. They are in order, so one look at the middle rules out half of them.`)
  return halve(h, 0, h.n - 1, 2)
}

const topic: Topic<Hunt, HuntState> = {
  slug: 'binary-search',
  title: 'Binary search',
  ...hunting(true),
  start: { list: SORTED, goal: 64 },
  legend: huntLegend,
  pseudo: [
    'binarySearch(a, x)',
    '  low = 0, high = n - 1',
    '  while low <= high',
    '    mid = (low + high) / 2, rounded down',
    '    if a[mid] = x, return mid',
    '    if a[mid] < x, low = mid + 1',
    '    else high = mid - 1',
    '  return not found',
  ],
  run,
}
export default topic
