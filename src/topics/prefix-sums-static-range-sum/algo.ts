import { type Boards, cellsOf, drawBoards } from '../../engine/boards.ts'
import { among, type Ask, asking } from '../../engine/ranges.ts'
import { plural, recorder } from '../../engine/record.ts'
import type { Tone, Topic } from '../../engine/types.ts'

function run({ list, what, a, b }: Ask) {
  const n = list.length
  const now = [...list]
  const p: (number | null)[] = Array(n + 1).fill(null)
  let above: Record<number, Tone> = {}
  let below: Record<number, Tone> = {}
  const count = what === 'Ask' ? 'Numbers read' : what === 'Build' ? 'Additions' : 'Sums changed'
  const { step, counts, frames } = recorder([count], (): Boards => ({
    ways: [[
      [{ id: 'a', title: 'the numbers', cells: cellsOf([now], (_, c) => above[c + 1]), cols: now.map((_, i) => String(i + 1)) }],
      [{ id: 'p', title: 'p: the sum of everything up to this place', cells: cellsOf([p], (_, c) => below[c]), cols: p.map((_, i) => String(i)) }],
    ]],
  }))
  const fill = () => { p[0] = 0; now.forEach((v, i) => { p[i + 1] = p[i]! + v }) }
  if (what === 'Build') {
    step(0, `For each place, we write down the sum of all numbers up to it. Then no range has to be added up again.`)
    p[0] = 0
    below = { 0: 'move' }
    step(1, 'Before the first number, the sum is 0.')
    now.forEach((v, i) => {
      p[i + 1] = p[i]! + v
      above = { [i + 1]: 'look' }
      below = { [i]: 'look', [i + 1]: 'move' }
      counts[count]++
      step(3, `Up to place ${i + 1}: ${p[i]} + ${v} = ${p[i + 1]}.`)
    })
    above = below = {}
    step(3, `Ready after ${plural(n, 'addition')}. Now the sum of any range needs only one subtraction.`)
    return frames
  }
  fill()
  if (what === 'Ask') {
    const [high, low] = [p[b]!, p[a - 1]!]
    for (let i = a; i <= b; i++) above[i] = 'focus'
    step(0, `Find the sum of ${among(a, b)}, the blue numbers. The sums p are already there.`)
    below = { [b]: 'look' }
    counts[count]++
    step(1, `p[${b}] = ${high} is the sum of places 1 to ${b}.${a > 1 ? ` But places 1 to ${a - 1} do not belong to our range.` : ''}`)
    for (let i = 1; i < a; i++) above[i] = 'red'
    below = { [b]: 'look', [a - 1]: 'red' }
    counts[count]++
    step(2, a > 1 ? `p[${a - 1}] = ${low} is the sum of exactly those. They have to go.` : 'The range begins at place 1, so only p[0] = 0 is taken away.')
    for (let i = a; i <= b; i++) above[i] = 'done'
    step(3, `The sum of ${among(a, b)} is ${high} − ${low} = ${high - low}. For any range, 2 numbers are enough.`)
    return frames
  }
  above = { [a]: 'look' }
  step(0, `Place ${a} changes from ${now[a - 1]} to ${b}. Every sum from there on contains this number.`)
  const more = b - now[a - 1]
  now[a - 1] = b
  above = { [a]: 'move' }
  for (let i = a; i <= n; i++) {
    const old = p[i]!
    p[i] = old + more
    below = { ...below, [i - 1]: i > a ? 'done' : 'idle', [i]: 'move' }
    counts[count]++
    step(3, `p[${i}] was ${old}. It ${more < 0 ? `goes down by ${-more}` : `goes up by ${more}`} and is ${p[i]} now.`)
  }
  above = below = {}
  step(3, `${plural(n - a + 1, 'sum')} had to be changed for one number. This is why prefix sums suit numbers that stay as they are.`)
  return frames
}

const topic: Topic<Ask, Boards> = {
  slug: 'prefix-sums-static-range-sum',
  title: 'Prefix sums',
  ...asking,
  start: { list: [5, 8, 6, 3, 2, 7, 2, 6], what: 'Ask', a: 3, b: 7 },
  legend: [['look', 'Being read'], ['move', 'Being written'], ['focus', 'Asked for'], ['red', 'Taken away'], ['done', 'Finished']],
  pseudo: ({ what }) => what === 'Build' ? [
    'build(a, n)',
    '  p[0] = 0',
    '  for i = 1 to n',
    '    p[i] = p[i - 1] + a[i]',
  ] : what === 'Ask' ? [
    'sum(from, to)',
    '  all = p[to]',
    '  before = p[from - 1]',
    '  return all - before',
  ] : [
    'change(place, value)',
    '  more = value - a[place]',
    '  for i = place to n',
    '    p[i] = p[i] + more',
  ],
  run,
  draw: drawBoards,
}
export default topic
