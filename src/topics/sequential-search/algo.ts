import type { Topic } from '../../engine/types.ts'
import { type Hunt, hunter, huntLegend, hunting, type HuntState } from '../../engine/hunt.ts'

function run(input: Hunt) {
  const h = hunter(input)
  const { a, s, goal, n } = h
  h.step(0, `Look for ${goal} in ${n} numbers. The list does not have to be in order, so check every number from the left.`)
  for (let i = 0; i < n; i++) {
    s.part = slot => slot >= i
    h.mark({ i })
    h.look(2, `Is ${a[i].v} at position ${i} equal to ${goal}? ${a[i].v === goal ? 'Yes.' : 'No, so go on.'}`, i)
    if (a[i].v === goal) return h.found(2, i)
  }
  return h.missing(3, `All ${n} numbers have been checked.`)
}

const topic: Topic<Hunt, HuntState> = {
  slug: 'sequential-search',
  title: 'Sequential search',
  ...hunting(false),
  start: { list: [42, 17, 68, 25, 91, 8, 53, 34, 76, 12, 60, 38], goal: 34 },
  legend: huntLegend,
  pseudo: ['sequentialSearch(a, x)', '  for i = 0 to n - 1', '    if a[i] = x, return i', '  return not found'],
  run,
}
export default topic
