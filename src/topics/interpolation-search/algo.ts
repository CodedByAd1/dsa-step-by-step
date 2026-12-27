import type { Topic } from '../../engine/types.ts'
import { type Hunt, hunter, huntLegend, hunting, type HuntState } from '../../engine/hunt.ts'
import { between } from '../../engine/sorter.ts'

function run(input: Hunt) {
  const h = hunter(input)
  const { a, s, goal, n } = h
  let [low, high] = [0, n - 1]
  h.step(0, `Look for ${goal} in ${n} numbers. Do not start in the middle. Guess from the size of ${goal} where it should be.`)
  while (low <= high) {
    const [x, y] = [a[low].v, a[high].v]
    s.part = between(low, high)
    h.mark({ low, high })
    if (goal < x || goal > y) {
      h.look(2, `This part runs from ${x} to ${y}, and ${goal} is ${goal < x ? 'smaller' : 'larger'} than all of it.`, low, high)
      return h.missing(9, `${goal} is outside the part that is left.`)
    }
    h.look(2, `This part runs from ${x} to ${y}, so ${goal} can be inside it.`, low, high)
    const span = high - low
    const pos = x === y ? low : low + Math.floor(((goal - x) * span) / (y - x))
    h.mark({ low, pos, high })
    h.look(4, x === y ? `Both ends are ${x}, so check position ${low}.`
      : `${goal} lies ${Math.round((100 * (goal - x)) / (y - x))}% of the way from ${x} to ${y}. Go equally far from position ${low} to ${high}: that is position ${pos}, which holds ${a[pos].v}.`, pos)
    if (a[pos].v === goal) return h.found(5, pos)
    const small = a[pos].v < goal
    if (small) low = pos + 1
    else high = pos - 1
    s.part = between(low, high)
    h.mark(low <= high ? { low, high } : {})
    h.step(small ? 6 : 7, `${a[pos].v} is ${small ? 'smaller' : 'larger'} than ${goal}, so keep only what is ${small ? 'to its right' : 'to its left'}.`)
  }
  return h.missing(9, 'No position is left.')
}

const topic: Topic<Hunt, HuntState> = {
  slug: 'interpolation-search',
  title: 'Interpolation search',
  ...hunting(true),
  start: { list: [3, 9, 14, 21, 26, 34, 39, 45, 52, 57, 64, 68, 75, 82, 88, 95], goal: 75 },
  legend: huntLegend,
  pseudo: [
    'interpolationSearch(a, x)',
    '  low = 0, high = n - 1',
    '  while low <= high, x in a[low]..a[high]',
    '    part = (x - a[low]) / (a[high] - a[low])',
    '    pos = low + part * (high - low)',
    '    if a[pos] = x, return pos',
    '    if a[pos] < x, low = pos + 1',
    '    else high = pos - 1',
    '',
    '  return not found',
  ],
  run,
}
export default topic
