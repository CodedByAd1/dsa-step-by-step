import type { Topic } from '../../engine/types.ts'
import { brief, type Chart, drawChart } from '../../engine/chart.ts'
import { plural, recorder } from '../../engine/record.ts'

const METHODS = ['Sequential search', 'Binary search']
export interface Hunt { binary: boolean; n: number }
/** How many numbers are looked at to find the one in place i, counted from 0. */
export function looks(binary: boolean, n: number, i: number) {
  if (!binary) return i + 1
  let [low, high, count] = [0, n - 1, 0]
  while (true) {
    const mid = (low + high) >> 1
    count++
    if (mid === i) return count
    if (mid < i) low = mid + 1
    else high = mid - 1
  }
}

function run({ binary, n }: Hunt) {
  const all = Array.from({ length: n }, (_, i) => looks(binary, n, i))
  const [best, worst] = [Math.min(...all), Math.max(...all)]
  const sum = all.reduce((a, b) => a + b, 0)
  const mean = sum / n
  let shown = 0
  let levels: NonNullable<Chart['levels']> = []
  let lit: number | null = null
  const { step, frames, counts } = recorder(['Looks so far'], (): Chart => ({
    title: 'how many numbers are looked at, for each place', left: 0.4, right: n + 0.6, top: Math.max(worst, 2),
    xs: all.map((_, i) => ({ at: i + 1, text: String(i + 1) })),
    bars: all.slice(0, shown).map((v, i) => ({ id: i, at: i + 1, v, text: String(v), tone: lit !== null ? (v === lit ? (lit === best ? 'done' : 'red') : 'dim') : i === shown - 1 && shown < n ? 'look' : 'focus' })),
    levels,
  }))
  const name = binary ? 'binary search' : 'sequential search'
  step(0, `How long does ${name} take in a ${binary ? 'sorted ' : ''}list of ${plural(n, 'number')}? That depends on where the number is. So try every place, and count how many numbers are looked at.`)
  all.forEach((v, i) => {
    shown = i + 1
    counts['Looks so far'] += v
    const why = binary ? (v === 1 ? 'It is in the middle, so it is found at once.' : `The list is halved ${v === 2 ? 'once' : `${v - 1} times`} first.`) : v === 1 ? 'It is the first one, so it is found at once.' : `The ${v === 2 ? 'number' : `${v - 1} numbers`} before it ${v === 2 ? 'is' : 'are'} looked at first.`
    step(2, `The number is in place ${i + 1}: ${plural(v, 'look')}. ${why}`)
  })
  const at = (v: number) => all.flatMap((x, i) => (x === v ? [i + 1] : []))
  const where = (v: number) => (at(v).length === 1 ? `place ${at(v)[0]}` : `${at(v).length} places, such as place ${at(v)[0]}`)
  lit = best
  levels = [{ id: 'best', at: best, text: `best ${best}`, tone: 'done' }]
  step(3, `The best case is the shortest bar: ${plural(best, 'look')}, at ${where(best)}. That is pure luck, so it says little about the method.`)
  lit = worst
  levels = [{ id: 'worst', at: worst, text: `worst ${worst}`, tone: 'red' }]
  step(4, `The worst case is the longest bar: ${plural(worst, 'look')}, at ${where(worst)}. This is a promise: it never takes longer. In general that is ${binary ? 'about log₂ n' : 'n'}.`)
  lit = null
  levels = [{ id: 'mean', at: mean, text: `average ${brief(mean)}`, tone: 'look' }]
  step(5, `The average case: if every place is equally likely, add all bars and divide by ${n}. ${sum} / ${n} = ${brief(mean)} looks. ${binary ? 'That is close to the worst case.' : 'That is about half of the worst case: (n + 1) / 2.'}`)
  levels = [{ id: 'worst', at: worst, text: `worst ${worst}`, tone: 'red' }, { id: 'mean', at: mean, text: `average ${brief(mean)}`, tone: 'look' }, { id: 'best', at: best, text: `best ${best}`, tone: 'done' }]
  if (binary) step(6, `All three together. The best case is O(1), but the average and the worst case are both O(log n). For a million numbers, binary search needs at most 20 looks.`)
  else step(6, `All three together. The best case is O(1), but the average and the worst case both grow like n. With twice as many numbers, both take twice as long.`)
  return frames
}

const topic: Topic<Hunt, Chart> = {
  slug: 'best-average-and-worst-case',
  title: 'Best, average and worst case',
  input: { kind: 'text', min: 1, max: 20, phoneMax: 12 },
  text: {
    fields: [['Method', METHODS], 'Numbers'],
    samples: [['Sequential search', '8'], ['Binary search', '7'], ['Binary search', '12'], ['Sequential search', '5'], ['Binary search', '20']],
    read: ([method, many], max) => (/^\s*\d{1,2}\s*$/.test(many) && Number(many) >= 1 && Number(many) <= max ? { binary: method === METHODS[1], n: Number(many) } : `Choose 1 to ${max} numbers.`),
    show: ({ binary, n }) => [METHODS[Number(binary)], String(n)],
    size: ({ n }) => n,
  },
  start: { binary: false, n: 8 },
  legend: [['done', 'Best'], ['look', 'Average'], ['red', 'Worst']],
  pseudo: [
    'study(method, n)',
    '  for each place i from 1 to n',
    '    looks[i] = looks needed to find place i',
    '  best = smallest of all looks',
    '  worst = largest of all looks',
    '  average = sum of all looks / n',
    '  return best, average, worst',
  ],
  tall: true,
  run,
  draw: (s, box) => drawChart(s, { x: 0, y: 0, ...box }),
}
export default topic
