import type { Area, Box, Shape, Topic } from '../../engine/types.ts'
import { type Costs, drawCosts, halves, saved } from '../../engine/chart.ts'
import { plural, recorder } from '../../engine/record.ts'

const PAID = 3
const WAYS = ['Twice as large', '2 places more']
export interface Growth { twice: boolean; n: number }
interface State { size: number; places: number; copied: number; full: boolean; costs: Costs }
/** The real cost of each append, starting with one place. */
export function prices({ twice, n }: Growth) {
  let places = 1
  return Array.from({ length: n }, (_, size) => {
    if (size < places) return 1
    places = twice ? places * 2 : places + 2
    return size + 1
  })
}

function run(input: Growth) {
  const { twice, n } = input
  const all = prices(input)
  const costs: number[] = []
  let [size, places, copied, full, now] = [0, 1, 0, false, '']
  const { step, frames, counts } = recorder(['Real cost', 'Paid'], (): State => ({ size, places, copied, full, costs: { costs: costs.slice(), paid: PAID, now, all: n, most: Math.max(...all) } }))
  step(0, `A dynamic array grows when it is full. It then needs a new array, ${twice ? 'twice as large' : 'with 2 places more'}, and every item is copied. That is costly. Is appending slow, then? We pay ${PAID} for each append.`)
  let dry = false
  all.forEach((cost, i) => {
    copied = 0
    now = ''
    if (size === places) {
      full = true
      step(1, `We want to append ${i + 1}, but ${places === 1 ? 'the only place is' : `all ${places} places are`} full.`)
      full = false
      places = twice ? places * 2 : places + 2
      copied = size
      step(2, `Make a new array with ${places} places, and copy ${size === 1 ? 'the item' : `all ${size} items`}. This costs ${size}.`)
    }
    size++
    costs.push(cost)
    now = 'on'
    counts['Real cost'] += cost
    counts.Paid += PAID
    const bank = saved({ costs, paid: PAID, now, all: 0, most: 0 })
    step(4, `Append ${i + 1}. ${cost === 1 ? 'There is a free place, so it costs only 1.' : `With the copies, this append costs ${cost - 1} + 1 = ${cost}.`} We pay ${PAID}. ${bank < 0 ? `Now ${-bank} ${bank === -1 ? 'coin is' : 'coins are'} missing${dry ? '.' : '. Paying 3 is not enough any more!'}` : `Saved: ${bank}.`}`)
    if (bank < 0) dry = true
  })
  copied = 0
  now = ''
  const real = counts['Real cost']
  if (twice) {
    step(5, `${plural(n, 'append')} cost ${real} together, and we paid ${PAID * n}. The array is ${size === places ? 'full' : 'partly full'}, and the savings pay for the next copying. They never fall below 0.`)
    step(5, `The copies are 1 + 2 + 4 + 8 + …, which is less than 2n. With the appends themselves, it is less than 3n. So one append costs O(1) on average: the amortized cost.`)
  } else {
    step(5, `${plural(n, 'append')} cost ${real} together, and we paid ${PAID * n}. ${dry ? 'That was not enough.' : 'It is still enough, but not for long. Try more items.'} With 2 places more, the array is full again after only 2 appends.`)
    step(5, `The copies are 1 + 3 + 5 + 7 + …, which grows like n². So one append costs O(n) on average. That is why real arrays grow by a factor, and not by a fixed number of places.`)
  }
  return frames
}

function drawCells(s: State, a: Area): Shape[] {
  const cols = Math.min(s.places, 8)
  const rows = Math.ceil(s.places / 8)
  const u = Math.min(46, (a.w - 12) / 8, (a.h - 26) / Math.max(2, rows))
  const [left, top] = [a.x + (a.w - cols * u) / 2, a.y + 22 + (a.h - 24 - rows * u) / 2]
  const text = `${s.size} of ${plural(s.places, 'place')} used`
  const out: Shape[] = [{ id: 'used', kind: 'text', x: a.x + a.w / 2, y: top - 11, tone: s.full ? 'red' : 'ink', text: s.full ? `${text}: full` : text, size: 13.5 }]
  for (let i = 0; i < s.places; i++) {
    const [x, y] = [left + ((i % 8) + 0.5) * u, top + (Math.floor(i / 8) + 0.5) * u]
    out.push({ id: `p${i}`, kind: 'box', x, y, w: u - 3, h: u - 3, r: 5, tone: 'line', hollow: true, width: 2 })
    if (i < s.size) out.push({ id: `v${i}`, kind: 'box', x, y, w: u - 8, h: u - 8, r: 4, tone: i < s.copied && !s.costs.now ? 'move' : s.costs.now && i === s.size - 1 ? 'look' : 'focus', text: String(i + 1), size: Math.min(16, u * 0.42) })
  }
  return out
}
function draw(s: State, box: Box): Shape[] {
  const [left, right] = halves(box, 0.42, 0.4)
  return [...drawCells(s, left), ...drawCosts(s.costs, right)]
}

const topic: Topic<Growth, State> = {
  slug: 'amortized-analysis-dynamic-array',
  title: 'Amortized cost: dynamic array',
  input: { kind: 'text', min: 1, max: 16, phoneMax: 16 },
  text: {
    fields: [['The new array is', WAYS], 'Appends'],
    samples: [['Twice as large', '9'], ['2 places more', '12'], ['Twice as large', '16'], ['2 places more', '16']],
    read: ([way, n], max) => (/^\s*\d{1,2}\s*$/.test(n) && Number(n) >= 1 && Number(n) <= max ? { twice: way !== WAYS[1], n: Number(n) } : `Choose 1 to ${max} appends.`),
    show: ({ twice, n }) => [WAYS[twice ? 0 : 1], String(n)],
    size: ({ n }) => n,
  },
  start: { twice: true, n: 9 },
  legend: [['look', 'New, or saved'], ['move', 'Copied, or costly'], ['done', 'Paid']],
  pseudo: [
    'append(item), and pay 3',
    '  if all places are full',
    '    make a larger array, copy each item',
    '    use the new array from now on',
    '  put the item into the next free place',
    'twice as large: total cost < 3n',
  ],
  tall: true,
  run,
  draw,
}
export default topic
