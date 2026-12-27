import type { Area, Box, Shape, Topic } from '../../engine/types.ts'
import { type Costs, drawCosts, halves, saved } from '../../engine/chart.ts'
import { plural, recorder } from '../../engine/record.ts'

const PAID = 2
interface State { bits: number[]; flipped: number[]; value: number; costs: Costs }

function run(last: number) {
  // The first one is the smallest.
  const bits: number[] = Array(last.toString(2).length).fill(0)
  const costs: number[] = []
  let flipped: number[] = []
  let value = 0
  const { step, frames, counts } = recorder(['Real cost', 'Paid'], (): State => ({ bits: bits.slice(), flipped, value, costs: { costs: costs.slice(), paid: PAID, now: flipped.length ? 'on' : '', all: last, most: bits.length } }))
  step(0, `A binary counter counts from 0 to ${last}. Changing one bit costs 1. Sometimes only one bit changes, sometimes all of them. What does one step cost on average?`)
  while (value < last) {
    let i = 0
    while (bits[i]) bits[i++] = 0
    bits[i] = 1
    value++
    flipped = Array.from({ length: i + 1 }, (_, k) => k)
    costs.push(i + 1)
    counts['Real cost'] += i + 1
    counts.Paid += PAID
    const bank = saved({ costs, paid: PAID, now: '', all: 0, most: 0 })
    step(i ? 3 : 4, `Count to ${value}. ${i ? `${i === 1 ? 'One 1 becomes 0, and its own coin pays' : `${i} ones become 0, and their own coins pay`} for it. Then one 0 becomes 1.` : 'Only the last bit changes, from 0 to 1.'} We pay ${PAID}: one coin for the new 1, and one coin to put on it. Cost ${i + 1}, saved ${bank}.`)
  }
  flipped = []
  const real = counts['Real cost']
  step(5, `Counting to ${last} changed ${plural(real, 'bit')}. We paid ${PAID} × ${last} = ${PAID * last}, so it was enough. The savings are always the number of ones, so they never fall below 0.`)
  step(5, `The last bit changes every time, the next one every 2nd time, then every 4th time. n + n/2 + n/4 + … is less than 2n. So a step costs O(1) on average.`)
  return frames
}

function drawBits(s: State, a: Area): Shape[] {
  const n = s.bits.length
  const u = Math.min(62, (a.w - 10) / n, (a.h - 40) / 0.95)
  const [h, left] = [u * 0.95, a.x + (a.w - n * u) / 2]
  const y = a.y + a.h / 2 + 2
  const out: Shape[] = [{ id: 'value', kind: 'text', x: a.x + a.w / 2, y: y - h / 2 - 12, tone: 'ink', text: `${s.value} in binary`, size: 14 }]
  s.bits.forEach((b, i) => {
    const x = left + (n - i - 0.5) * u
    out.push({ id: `b${i}`, kind: 'box', x, y, w: u - 5, h: h - 3, r: 7, tone: s.flipped.includes(i) ? (b ? 'look' : 'move') : b ? 'focus' : 'dim', text: String(b), size: Math.min(24, u * 0.5) })
    if (b) out.push({ id: `c${i}`, kind: 'dot', x: x + u * 0.29, y: y - h * 0.27, r: Math.max(2.5, u * 0.075), tone: 'black' })
    out.push({ id: `p${i}`, kind: 'text', x, y: y + h / 2 + 9, tone: 'soft', text: String(2 ** i), size: 12 })
  })
  return out
}
function draw(s: State, box: Box): Shape[] {
  const [left, right] = halves(box, 0.42, 0.36)
  return [...drawBits(s, left), ...drawCosts(s.costs, right)]
}

const topic: Topic<number, State> = {
  slug: 'amortized-analysis-binary-counter',
  title: 'Amortized cost: binary counter',
  input: { kind: 'text', min: 1, max: 32, phoneMax: 16 },
  text: {
    fields: ['Count up to'],
    samples: [['8'], ['16'], ['11'], ['32']],
    read: ([text], max) => (/^\s*\d{1,2}\s*$/.test(text) && Number(text) >= 1 && Number(text) <= max ? Number(text) : `Choose a number from 1 to ${max}.`),
    show: n => [String(n)],
    size: n => n,
  },
  start: 8,
  legend: [['look', 'New 1'], ['move', 'Back to 0'], ['focus', '1 with a coin'], ['done', 'Paid']],
  pseudo: [
    'add 1 to the counter, and pay 2',
    '  i = 0   // the last bit',
    '  while bit i is 1',
    '    make bit i 0, i = i + 1   // its coin',
    '  make bit i 1   // and put a coin on it',
    'total cost < 2 × number of steps',
  ],
  tall: true,
  run,
  draw,
}
export default topic
