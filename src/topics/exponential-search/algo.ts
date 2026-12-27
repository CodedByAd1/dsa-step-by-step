import type { Topic } from '../../engine/types.ts'
import { halve, type Hunt, hunter, huntLegend, hunting, type HuntState, SORTED } from '../../engine/hunt.ts'
import { between } from '../../engine/sorter.ts'

function run(input: Hunt) {
  const h = hunter(input)
  const { a, s, goal, n } = h
  h.step(0, `Look for ${goal} in ${n} numbers. First find a part that must hold it, in bigger and bigger steps from the left.`)
  h.mark({ 0: 0 })
  h.look(1, `Check position 0. It holds ${a[0].v}.`, 0)
  if (a[0].v === goal) return h.found(1, 0)
  let bound = 1
  while (bound < n && a[bound].v <= goal) {
    const from = bound
    s.part = slot => slot >= from
    h.mark({ bound })
    h.look(3, `Position ${bound} holds ${a[bound].v}, which is not larger than ${goal}. So double the bound from ${bound} to ${2 * bound}.`, bound)
    bound *= 2
  }
  const [low, high] = [Math.floor(bound / 2), Math.min(bound, n - 1)]
  s.part = between(low, high)
  h.mark({ low, high })
  if (bound < n) h.look(3, `Position ${bound} holds ${a[bound].v}, which is larger than ${goal}. So ${goal} can only be from position ${low} to ${high}.`, bound)
  else h.step(4, `Position ${bound} is past the end, so ${goal} can only be from position ${low} to ${high}, the last one.`)
  h.step(5, `Now use binary search on these ${high - low + 1} numbers.`)
  return halve(h, low, high, 5)
}

const topic: Topic<Hunt, HuntState> = {
  slug: 'exponential-search',
  title: 'Exponential search',
  ...hunting(true),
  start: { list: SORTED, goal: 31 },
  legend: huntLegend,
  pseudo: [
    'exponentialSearch(a, x)',
    '  if a[0] = x, return 0',
    '  bound = 1',
    '  double bound until a[bound] > x or the end',
    '  low = bound / 2, high = min(bound, n - 1)',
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
