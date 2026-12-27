import type { Box, Topic } from '../../engine/types.ts'
import { drawBars } from '../../engine/bars.ts'
import { RANK, type Rank, ranking, type RankState } from '../../engine/hunt.ts'
import { fixed, pickInt } from '../../engine/random.ts'
import { clamp, nth, plural } from '../../engine/record.ts'
import { type Item, sorter } from '../../engine/sorter.ts'

function run(input: Rank) {
  const rnd = input === START ? fixed(40595) : Math.random
  const { list, k } = input
  const n = list.length
  const size = Math.min(n, Math.max(2, Math.round(2 * Math.sqrt(n))))
  const m = sorter(list, 2, ['Numbers read'], () => ({ k }))
  const { a, rows, s } = m
  const sample = rows[1]
  s.spans = [{ id: 'list', text: 'list', from: 0, to: n - 1, lane: 0 }]
  m.step(0, `Find a number close to the ${nth(k)} smallest of ${n}, and read only a few of them.`)
  m.step(1, `Read ${size} numbers, twice the square root of ${n}. That is ${Math.round((100 * size) / n)}% of this list. Of a million numbers it would be 0.2%.`)
  s.spans = [...s.spans, { id: 'sample', text: 'sample', from: 0, to: size - 1, lane: 1 }]
  const home = new Map<Item, number>()
  for (let c = 0; c < size; c++) {
    const left = a.flatMap((b, i) => (rows[0][i] ? [i] : []))
    const i = left[pickInt(0, left.length - 1, rnd)]
    const b = a[i]
    home.set(b, i)
    rows[0][i] = undefined
    sample[c] = b
    m.counts['Numbers read']++
    m.step(3, `Pick a position at random: ${i + 1}. Its number, ${b.v}, goes into the sample.`, { move: [b] })
  }
  ;(sample as Item[]).sort((p, q) => p.v - q.v)
  m.step(4, `Sort the sample. That is quick, because it has only ${size} numbers.`, { move: sample as Item[] })
  const r = clamp(Math.ceil((k * size) / n), 1, size)
  const pick = sample[r - 1]!
  s.focus = pick
  m.step(5, `The ${nth(k)} of ${n} numbers is ${Math.round((100 * k) / n)}% of the way up. In a sample of ${size} that is about the ${nth(r)} number, ${pick.v}.`)
  // Only the page does this. The method itself never looks at the rest.
  for (const [b, i] of home) rows[0][i] = b
  rows[1] = []
  s.spans = [{ id: 'list', text: 'list', from: 0, to: n - 1, lane: 0 }]
  const sorted = list.slice().sort((x, y) => x - y)
  const [low, high] = [sorted.indexOf(pick.v) + 1, sorted.lastIndexOf(pick.v) + 1]
  const off = k < low ? low - k : k > high ? k - high : 0
  const exact = a.find(b => b.v === sorted[k - 1])!
  if (off) s.done.add(exact)
  else {
    s.focus = undefined
    s.done.add(pick)
  }
  m.step(6, off
    ? `The answer is ${pick.v}. Let us check it: the true ${nth(k)} smallest is ${exact.v}, and ${pick.v} is the ${nth(k < low ? low : high)}. So we are ${plural(off, 'place')} off.`
    : `The answer is ${pick.v}. Let us check it: this time it is exactly the ${nth(k)} smallest. With another sample it can be a few places off.`)
  return m.frames
}

const START: Rank = { list: [...RANK.list, 71, 29, 84], k: 8 }

const topic: Topic<Rank, RankState> = {
  slug: 'approximate-selection-by-sampling',
  title: 'Approximate selection by sampling',
  ...ranking,
  start: START,
  legend: [['move', 'Just moved'], ['focus', 'Chosen from the sample'], ['done', 'True answer']],
  pseudo: [
    'approximateSelect(a, k)',
    '  s = 2 * square root of n',
    '  repeat s times',
    '    put a random new a[i] in the sample',
    '  sort the sample',
    '  r = k * s / n, rounded up',
    '  return the r-th number of the sample',
  ],
  tall: true,
  run,
  draw: (s: RankState, box: Box) => drawBars(s, box),
  tap: input => ({ ...input }),
  tapHint: 'Tap the picture for a new sample.',
}
export default topic
