import type { Box, Shape, Topic } from '../../engine/types.ts'
import { type Board, drawBoards } from '../../engine/boards.ts'
import { type Chart, drawChart, halves, nice } from '../../engine/chart.ts'
import { fromSeed, pickInt } from '../../engine/random.ts'
import { parseNumbers } from '../../engine/parse.ts'
import { recorder } from '../../engine/record.ts'

const SEARCHES = 1000
const two = (v: number) => String(Math.round(v * 100) / 100)
/** What one search costs on average, if place i needs i looks. */
export const expected = (weights: number[]) => weights.reduce((sum, w, i) => sum + w * (i + 1), 0) / weights.reduce((a, b) => a + b, 0)
interface State { board: Board; chart: Chart }

function run(weights: number[]) {
  const all = weights.reduce((a, b) => a + b, 0)
  let now = weights
  let filled = 0
  let looks = false
  let sums = 0
  let trials: [number, number][] | null = null
  let level: number | null = null
  const { step, frames, counts } = recorder(['Expected cost'], (): State => {
    const chance = now.map(w => w / all)
    const row = (tone: 'focus' | 'look' | 'done', upTo: number, text: (i: number) => string) => now.map((_, i) => (i < upTo ? { text: text(i), tone: tone === 'done' && i === upTo - 1 && upTo < now.length ? 'look' as const : tone } : { text: '', open: true }))
    return {
      board: {
        id: 't', rows: ['place', 'wanted', 'chance', 'looks', 'share'],
        cells: [now.map((_, i) => ({ text: String(i + 1), tone: 'dim' as const })), now.map(w => ({ text: String(w), tone: 'dim' as const })), row('focus', filled, i => two(chance[i])), row('look', looks ? now.length : 0, i => String(i + 1)), row('done', sums, i => two(chance[i] * (i + 1)))],
      },
      chart: trials
        ? { title: `average looks after so many searches`, left: 0, right: SEARCHES, top: now.length, xs: [0, 250, 500, 750, 1000].map(n => ({ at: n, text: String(n) })), lines: [{ id: 'mean', points: trials, tone: 'move' }], levels: [{ id: 'e', at: level!, text: `expected ${two(level!)}`, tone: 'done' }] }
        : { title: 'chance of each place', left: 0.4, right: now.length + 0.6, top: nice(Math.max(...chance)), xs: now.map((_, i) => ({ at: i + 1, text: String(i + 1) })), bars: chance.slice(0, filled).map((p, i) => ({ id: i, at: i + 1, v: p, text: two(p), tone: sums === i + 1 && sums < now.length ? 'look' : 'focus' })) },
    }
  })
  step(0, `A list has ${now.length} places, and place i needs i looks. But some places are wanted more often than others. In ${all} searches, place 1 was wanted ${weights[0] === 1 ? 'once' : `${weights[0]} times`}. What does one search cost on average?`)
  filled = now.length
  step(1, `First find the chances. Divide each number by the sum ${all}. Place 1 has the chance ${weights[0]} / ${all} = ${two(weights[0] / all)}. All chances add up to 1. This is a probability distribution.`)
  looks = true
  step(2, `Now write down the cost of each place. A search from the front needs 1 look for place 1, 2 looks for place 2, and so on.`)
  now.forEach((w, i) => {
    sums = i + 1
    counts['Expected cost'] = Math.round((counts['Expected cost'] + (w / all) * (i + 1)) * 1000) / 1000
    step(3, `Place ${i + 1}: chance × cost = ${two(w / all)} × ${i + 1} = ${two((w / all) * (i + 1))}. ${i === 0 ? 'This is its share of the average.' : `The sum so far is ${two(counts['Expected cost'])}.`}`)
  })
  const mean = expected(weights)
  step(4, `The expected cost is the sum of all shares: ${two(mean)} looks. If all places had the same chance, it would be ${two((now.length + 1) / 2)}.`)
  // Tries it out, with the chances above.
  const rnd = fromSeed(all)
  trials = []
  level = mean
  let paid = 0
  for (let k = 1; k <= SEARCHES; k++) {
    let ticket = pickInt(1, all, rnd)
    let i = 0
    while (ticket > weights[i]) ticket -= weights[i++]
    paid += i + 1
    if (k === 1 || k % 25 === 0) trials.push([k, paid / k])
  }
  step(5, `Let us try it out with ${SEARCHES} random searches. At first the average jumps up and down. Then it comes close to the expected cost: ${two(paid / SEARCHES)} looks after ${SEARCHES} searches.`)
  trials = null
  now = [...weights].sort((a, b) => b - a)
  counts['Expected cost'] = Math.round(expected(now) * 1000) / 1000
  const better = expected(now) < mean - 1e-9
  step(6, better ? `Can we do better? Yes: put the most wanted items first. Then the expected cost is only ${two(expected(now))} looks, and not ${two(mean)}. No other order is better.` : `Can we do better? No. The most wanted items are first already, so ${two(mean)} looks is the best that any order can reach.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const [left, right] = halves(box, 0.52, 0.5)
  return [...drawBoards({ ways: [[[s.board]]] }, box, left), ...drawChart(s.chart, right)]
}

const topic: Topic<number[], State> = {
  slug: 'probability-distributions-and-expected-cost',
  title: 'Expected cost',
  input: { kind: 'text', min: 2, max: 8, phoneMax: 6 },
  text: {
    fields: ['How often is each place wanted?'],
    samples: [['1 2 3 4'], ['5 1 3 1'], ['1 1 1 1 1'], ['1 9'], ['2 4 1 3 6']],
    read: ([text], max) => parseNumbers(text, 2, max),
    show: list => [list.join(' ')],
    make: n => Array.from({ length: n }, () => pickInt(1, 9)),
    size: list => list.length,
  },
  start: [1, 2, 3, 4],
  legend: [['focus', 'Chance'], ['look', 'Cost'], ['done', 'Chance × cost'], ['move', 'Try-out']],
  pseudo: [
    'expectedCost(wanted)',
    '  chance[i] = wanted[i] / sum of wanted',
    '  cost[i] = i   // looks for place i',
    '  add chance[i] × cost[i] for each i',
    '  return the sum',
    'check it with many random searches',
    'best order: most wanted items first',
  ],
  tall: true,
  run,
  draw,
}
export default topic
