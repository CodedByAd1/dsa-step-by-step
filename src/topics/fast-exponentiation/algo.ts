import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawGrid, type Grid } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'

export interface Power { base: number; n: number }
interface State { grid: Grid; words: string; over: boolean }
const LIMIT = 1e9

function run({ base, n }: Power) {
  const bits = n.toString(2)
  /** Column k from the right stands for base to the power 2^k. */
  const powers: number[] = []
  const used: number[] = []
  let [result, left, at, fresh, over] = [1, n, -1, false, false]
  let words = 'result = 1'
  const size = bits.length
  const ones = Array.from({ length: size }, (_, k) => k).filter(k => bits[size - 1 - k] === '1').map(k => 2 ** k).reverse()
  const { step, counts, frames } = recorder(['Multiplications'], (): State => ({
    words, over,
    grid: {
      name: `${n} = ${ones.join(' + ')}, in binary ${bits}`,
      rows: ['bit', 'power'], cols: Array.from({ length: size }, (_, c) => String(2 ** (size - 1 - c))), most: [96, 44],
      cells: [
        Array.from({ length: size }, (_, c) => ({ text: bits[c], tone: size - 1 - c === at && !fresh ? 'look' as const : used.includes(size - 1 - c) ? 'done' as const : 'dim' as const })),
        Array.from({ length: size }, (_, c) => {
          const k = size - 1 - c
          return k < powers.length ? { text: String(powers[k]), tone: k === at && fresh ? 'move' as const : used.includes(k) ? 'done' as const : k === at ? 'look' as const : 'idle' as const } : { text: '', open: true }
        }),
      ],
    },
  }))
  step(0, `Work out ${base}^${n}, which is ${base} multiplied by itself, ${n} times over. The binary form shows a shortcut: ${n} = ${ones.join(' + ')}, so only ${ones.length === 1 ? 'this power is' : 'these powers are'} needed.`)
  powers.push(base)
  at = 0
  fresh = true
  step(1, `Start with result = 1 and square = ${base}. Read the bits of ${n} from right to left.`)
  while (left > 0) {
    fresh = false
    const square = powers[at]
    if (left % 2) {
      const before = result
      result *= square
      counts.Multiplications++
      used.push(at)
      words = `result = ${before} × ${square} = ${result}`
      step(3, `n is ${left}, which is odd, so this bit is 1. Multiply the result by ${square}: ${before} × ${square} = ${result}.`)
    } else step(3, `n is ${left}, which is even, so this bit is 0. The power ${square} is not needed. Leave the result at ${result}.`)
    words = `result = ${result}`
    left = Math.floor(left / 2)
    if (!left) break
    powers.push(square * square)
    counts.Multiplications++
    at++
    fresh = true
    step(5, `Halve n, so it is ${left}. Square the power: ${square} × ${square} = ${square * square}. That is ${base}^${2 ** at}, reached with a single multiplication.`)
  }
  over = true
  fresh = false
  at = -1
  words = `${base}^${n} = ${result}`
  step(6, `n is 0, so ${base}^${n} = ${result}. It took ${plural(counts.Multiplications, 'multiplication')}. Multiplying one by one takes ${n - 1}. ${n < 6 ? 'The shortcut starts to pay with larger powers.' : 'For a power of 1,000,000 it would be 26 against 999,999.'}`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  return [
    ...drawGrid(s.grid, { x: 0, y: 0, w: box.w, h: box.h - 34 }),
    { id: 'words', kind: 'text', x: box.w / 2, y: box.h - 20, tone: s.over ? 'done' : 'ink', text: s.words, size: Math.min(20, (box.w - 12) / (s.words.length * 0.56)) },
  ]
}

const topic: Topic<Power, State> = {
  slug: 'fast-exponentiation',
  title: 'Fast exponentiation',
  input: { kind: 'text', min: 1, max: 29, phoneMax: 29 },
  text: {
    fields: ['Base', 'Power'],
    samples: [['2', '10'], ['3', '16'], ['2', '29'], ['7', '9'], ['5', '1'], ['10', '7']],
    read([b, p], max) {
      const [base, n] = [b, p].map(t => (/^\s*\d{1,2}\s*$/.test(t) ? Number(t) : 0))
      if (base < 1) return 'Use a whole number from 1 to 99 as the base.'
      if (n < 1 || n > max) return `Use a whole number from 1 to ${max} as the power.`
      return base ** n < LIMIT ? { base, n } : `${base}^${n} is too long for the picture. Keep the answer below 1,000,000,000.`
    },
    show: ({ base, n }) => [String(base), String(n)],
  },
  start: { base: 3, n: 13 },
  legend: [['look', 'Bit being read'], ['move', 'Just squared'], ['done', 'Part of the answer']],
  pseudo: [
    'power(base, n)',
    '  result = 1, square = base',
    '  while n > 0',
    '    if n is odd, result = result * square',
    '    n = n / 2, rounded down',
    '    if n > 0, square = square * square',
    '  return result',
  ],
  run,
  draw,
}
export default topic
