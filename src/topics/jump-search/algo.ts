import type { Topic } from '../../engine/types.ts'
import { type Hunt, hunter, huntLegend, hunting, type HuntState, SORTED } from '../../engine/hunt.ts'
import { nth } from '../../engine/record.ts'
import { between } from '../../engine/sorter.ts'

function run(input: Hunt) {
  const h = hunter(input)
  const { a, s, goal, n } = h
  const step = Math.floor(Math.sqrt(n))
  h.step(1, `Look for ${goal} in ${n} numbers. The square root of ${n} is about ${step}, so check only every ${step === 1 ? '' : `${nth(step)} `}number first.`)
  let start = 0
  for (;;) {
    const end = Math.min(start + step, n) - 1
    const from = start
    s.part = slot => slot >= from
    h.mark({ start, end })
    const small = a[end].v < goal
    h.look(4, `The block from ${start} to ${end} ends with ${a[end].v}. ${small ? `That is smaller than ${goal}, so jump over the whole block.` : `That is not smaller than ${goal}, so if ${goal} is in the list, it is in this block.`}`, end)
    if (!small) {
      s.part = between(start, end)
      break
    }
    start = end + 1
    if (start >= n) return h.missing(6, `Even the last number, ${a[end].v}, is too small.`)
  }
  for (let i = start; ; i++) {
    h.mark({ i })
    const { v } = a[i]
    h.look(8, v === goal ? `Go through the block one by one. ${v} is equal to ${goal}.` : v < goal ? `Go through the block one by one. ${v} is smaller than ${goal}, so go on.` : `${v} is larger than ${goal}, and every number after it is larger still.`, i)
    if (v === goal) return h.found(9, i)
    if (v > goal) return h.missing(10, `${goal} should be before ${v}, but it is not there.`)
  }
}

const topic: Topic<Hunt, HuntState> = {
  slug: 'jump-search',
  title: 'Jump search',
  ...hunting(true),
  start: { list: SORTED, goal: 58 },
  legend: huntLegend,
  pseudo: [
    'jumpSearch(a, x)',
    '  step = square root of n, rounded down',
    '  start = 0',
    '  end = the last position of the block',
    '  while a[end] < x',
    '    start = start + step, set end again',
    '    if start >= n, return not found',
    '',
    '  for i = start to end, while a[i] <= x',
    '    if a[i] = x, return i',
    '  return not found',
  ],
  run,
}
export default topic
