import type { Box, Shape, Topic } from '../../engine/types.ts'
import { brief, type Chart, drawChart, halves } from '../../engine/chart.ts'
import { pickInt } from '../../engine/random.ts'
import { recorder } from '../../engine/record.ts'

export interface Rule { a: number; b: number; k: number }
const LEVELS = 5
const small = (d: number) => '₀₁₂₃₄₅₆₇₈₉'[d]
/** n to the power of p, as it is usually written. */
const power = (p: number) => (p === 0 ? '1' : p === 1 ? 'n' : Number.isInteger(p) ? `n${'⁰¹²³⁴⁵⁶⁷⁸⁹'[p]}` : `n^${p.toFixed(2)}`)
export function master({ a, b, k }: Rule) {
  const [more, less] = [a, b ** k]
  // Whole numbers are compared, because logarithms are not exact.
  const p = [0, 1, 2, 3, 4].find(e => b ** e === a) ?? Math.log(a) / Math.log(b)
  const way = more > less ? 1 : more === less ? 2 : 3
  return { p, way, answer: way === 1 ? power(p) : way === 2 ? (k ? `${power(k)} log n` : 'log n') : power(k) }
}
interface State { lines: { text: string; tone: 'dim' | 'look' | 'done' }[]; chart: Chart | null }

function run(input: Rule) {
  const { a, b, k } = input
  const { p, way, answer } = master(input)
  const lines: State['lines'] = []
  const ratio = a / b ** k
  let chart: Chart | null = null
  const { step, frames } = recorder([], (): State => ({ lines: lines.map((l, i) => ({ ...l, tone: l.tone === 'done' ? 'done' : i === lines.length - 1 ? 'look' : 'dim' })), chart }))
  const add = (text: string, tone: 'dim' | 'done' = 'dim') => lines.push({ text, tone })
  const left = `n^(log${small(b)} ${a})`
  add(`T(n) = ${a === 1 ? '' : a}T(n/${b}) + ${power(k)}`)
  step(0, `Each call makes ${a === 1 ? 'one smaller call' : `${a} smaller calls`} of size n/${b}, and has ${k ? `${power(k)} steps` : 'one step'} of its own. How long does it take in total? The Master theorem compares two numbers.`)
  add(`leaves: ${left} = ${power(p)}`)
  step(1, `The first number: how many calls of size 1 are there at the end? There are ${left}, because log${small(b)} ${a} = ${Number.isInteger(p) ? p : p.toFixed(2)}. So ${p === 0 ? 'there is only one' : `they take about ${power(p)} steps`}.`)
  add(`first call: ${power(k)}`)
  step(2, `The second number: the own work of the first call is ${power(k)}. Now compare the exponents ${Number.isInteger(p) ? p : p.toFixed(2)} and ${k}. The larger one wins.`)
  const work = Array.from({ length: LEVELS + 1 }, (_, i) => ratio ** i)
  chart = {
    title: 'work of each level (first call = 1)', left: -0.6, right: LEVELS + 0.6, top: Math.max(...work), plain: true,
    xs: work.map((_, i) => ({ at: i, text: i ? String(i) : 'first' })),
    bars: work.map((v, i) => ({ id: i, at: i, v, text: brief(v), tone: way === 2 ? 'look' : i === (way === 1 ? LEVELS : 0) ? 'done' : 'focus' })),
  }
  const compare = `Each level has ${a === 1 ? 'as many calls' : `${a} times as many calls`}, and each call has ${b ** k === 1 ? 'the same work' : `${b ** k} times less work`}.`
  if (way === 1) {
    add(`${left} is larger: case 1`)
    step(3, `${compare} So the work grows from level to level, and the last level decides. This is case 1.`)
  } else if (way === 2) {
    add('both are equal: case 2')
    step(4, `${compare} So every level has the same work, and there are about log n levels. This is case 2.`)
  } else {
    add(`${power(k)} is larger: case 3`)
    step(5, `${compare} So the work shrinks from level to level, and the first call decides. This is case 3.`)
  }
  add(`T(n) = Θ(${answer})`, 'done')
  const known: Record<string, string> = { '1 2 0': 'This is binary search.', '2 2 1': 'This is merge sort.', '7 2 2': 'This is Strassen’s matrix multiplication.', '8 2 2': 'This is matrix multiplication with 8 parts.', '2 2 0': 'This is finding the largest number in halves.', '3 2 1': 'This is Karatsuba’s way to multiply large numbers.' }
  step(way + 2, `So T(n) = Θ(${answer}). ${known[`${a} ${b} ${k}`] ?? (way === 1 ? 'To make it quicker, make fewer calls.' : way === 2 ? 'To make it quicker, change both parts.' : 'To make it quicker, reduce the own work of a call.')}`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const [text, side] = halves(box, 0.46, 0.5)
  const h = Math.min(38, (text.h - 4) / 5)
  const w = Math.min(text.w - 12, 330)
  const top = text.y + (text.h - 5 * h) / 2
  const longest = Math.max(20, ...s.lines.map(l => l.text.length))
  return [
    ...s.lines.map((l, i): Shape => ({ id: `l${i}`, kind: 'box', x: text.x + text.w / 2, y: top + (i + 0.5) * h, w, h: h - 5, r: 5, tone: l.tone, text: l.text, size: Math.min(16, h * 0.55, (w - 12) / (longest * 0.53)) })),
    ...(s.chart ? drawChart(s.chart, side) : []),
  ]
}

const topic: Topic<Rule, State> = {
  slug: 'master-theorem',
  title: 'Master theorem',
  input: { kind: 'text', min: 9, max: 9, phoneMax: 9 },
  text: {
    fields: ['Calls a', 'Divide by b', ['Own work', ['1', 'n', 'n²', 'n³']]],
    samples: [['2', '2', 'n'], ['1', '2', '1'], ['7', '2', 'n²'], ['2', '2', 'n²'], ['3', '2', 'n'], ['9', '3', 'n²'], ['4', '2', 'n³']],
    read([a, b, work]) {
      if (!/^\s*[1-9]\s*$/.test(a)) return 'Choose 1 to 9 calls for a.'
      if (!/^\s*[2-9]\s*$/.test(b)) return 'Choose 2 to 9 for b. The calls must get smaller.'
      return { a: Number(a), b: Number(b), k: Math.max(0, ['1', 'n', 'n²', 'n³'].indexOf(work)) }
    },
    show: ({ a, b, k }) => [String(a), String(b), ['1', 'n', 'n²', 'n³'][k]],
    make: () => ({ a: pickInt(1, 9), b: pickInt(2, 4), k: pickInt(0, 3) }),
    size: () => 9,
  },
  start: { a: 2, b: 2, k: 1 },
  legend: [['look', 'New, or all equal'], ['done', 'Decides']],
  pseudo: [
    'master(T(n) = aT(n/b) + n^k)',
    '  p = log_b a   // n^p calls at the end',
    '  compare p with k',
    '  if p > k, return Θ(n^p)          // case 1',
    '  if p = k, return Θ(n^k log n)    // case 2',
    '  if p < k, return Θ(n^k)          // case 3',
  ],
  tall: true,
  run,
  draw,
}
export default topic
