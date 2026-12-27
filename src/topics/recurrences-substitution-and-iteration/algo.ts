import type { Box, Shape, Topic } from '../../engine/types.ts'
import { type Board, drawBoards } from '../../engine/boards.ts'
import { halves } from '../../engine/chart.ts'
import { recorder } from '../../engine/record.ts'

interface Rule {
  name: string; from: string
  value(n: number, T: (m: number) => number): number
  /** The first three lines of the iteration, the line after k rounds, the last k, and the closed form. */
  lines: [string, string, string]; pattern: string; stop: string; insert: string; closed: string
  exact(n: number): number
  proof: [guess: string, insert: string]
  grows: string; why: string
}
const lg = Math.log2
const rules: Rule[] = [
  { name: 'T(n − 1) + 1', from: 'Sequential search: look at one number, then search the rest.', value: (n, T) => T(n - 1) + 1, lines: ['T(n − 1) + 1', 'T(n − 2) + 2', 'T(n − 3) + 3'], pattern: 'T(n − k) + k', stop: 'k = n − 1', insert: 'T(1) + n − 1', closed: 'n', exact: n => n, proof: ['T(n − 1) = n − 1', '(n − 1) + 1 = n'], grows: 'n', why: 'one step for each item' },
  { name: 'T(n − 1) + n', from: 'Quick sort with bad luck: n steps, and only one number is out of the way.', value: (n, T) => T(n - 1) + n, lines: ['T(n − 1) + n', 'T(n − 2) + (n−1) + n', 'T(n − 3) + (n−2) + (n−1) + n'], pattern: 'T(n − k) + (n−k+1) + … + n', stop: 'k = n − 1', insert: '1 + 2 + 3 + … + n', closed: 'n(n + 1) / 2', exact: n => (n * (n + 1)) / 2, proof: ['T(n − 1) = (n − 1)n / 2', '(n − 1)n / 2 + n = n(n + 1) / 2'], grows: 'n²', why: 'about n rounds with n/2 steps on average' },
  { name: 'T(n/2) + 1', from: 'Binary search: one look, and half of the list is left.', value: (n, T) => T(n / 2) + 1, lines: ['T(n/2) + 1', 'T(n/4) + 2', 'T(n/8) + 3'], pattern: 'T(n/2ᵏ) + k', stop: 'k = log₂ n', insert: 'T(1) + log₂ n', closed: 'log₂ n + 1', exact: n => lg(n) + 1, proof: ['T(n/2) = log₂ (n/2) + 1 = log₂ n', 'log₂ n + 1 is what we wanted'], grows: 'log n', why: 'one step for each halving' },
  { name: 'T(n/2) + n', from: 'Finding the middle number with good luck: n steps, and half is left.', value: (n, T) => T(n / 2) + n, lines: ['T(n/2) + n', 'T(n/4) + n/2 + n', 'T(n/8) + n/4 + n/2 + n'], pattern: 'T(n/2ᵏ) + … + n/4 + n/2 + n', stop: 'k = log₂ n', insert: '1 + 2 + 4 + … + n/2 + n', closed: '2n − 1', exact: n => 2 * n - 1, proof: ['T(n/2) = 2(n/2) − 1 = n − 1', '(n − 1) + n = 2n − 1'], grows: 'n', why: 'each round costs half as much as the one before' },
  { name: '2T(n/2) + 1', from: 'Finding the largest number in halves: two halves, then one comparison.', value: (n, T) => 2 * T(n / 2) + 1, lines: ['2T(n/2) + 1', '4T(n/4) + 2 + 1', '8T(n/8) + 4 + 2 + 1'], pattern: '2ᵏ T(n/2ᵏ) + 2ᵏ − 1', stop: 'k = log₂ n', insert: 'n T(1) + n − 1', closed: '2n − 1', exact: n => 2 * n - 1, proof: ['T(n/2) = 2(n/2) − 1 = n − 1', '2(n − 1) + 1 = 2n − 1'], grows: 'n', why: 'one comparison for each pair that is joined' },
  { name: '2T(n/2) + n', from: 'Merge sort: sort two halves, then merge them in n steps.', value: (n, T) => 2 * T(n / 2) + n, lines: ['2T(n/2) + n', '4T(n/4) + 2n', '8T(n/8) + 3n'], pattern: '2ᵏ T(n/2ᵏ) + kn', stop: 'k = log₂ n', insert: 'n T(1) + n log₂ n', closed: 'n log₂ n + n', exact: n => n * lg(n) + n, proof: ['T(n/2) = (n/2) log₂ (n/2) + n/2', '2T(n/2) + n = n(log₂ n − 1) + n + n'], grows: 'n log n', why: 'n steps in each of the log n rounds' },
  { name: '2T(n − 1) + 1', from: 'Tower of Hanoi: move n − 1 discs twice, and the largest one once.', value: (n, T) => 2 * T(n - 1) + 1, lines: ['2T(n − 1) + 1', '4T(n − 2) + 2 + 1', '8T(n − 3) + 4 + 2 + 1'], pattern: '2ᵏ T(n − k) + 2ᵏ − 1', stop: 'k = n − 1', insert: '2ⁿ⁻¹ T(1) + 2ⁿ⁻¹ − 1', closed: '2ⁿ − 1', exact: n => 2 ** n - 1, proof: ['T(n − 1) = 2ⁿ⁻¹ − 1', '2(2ⁿ⁻¹ − 1) + 1 = 2ⁿ − 1'], grows: '2ⁿ', why: 'each further item doubles the work' },
]
export interface Task { rule: number; n: number }
interface State { lines: string[]; now: number; board: Board | null; wide: number }

export function solve({ rule, n }: Task) {
  const T = (m: number): number => (m <= 1 ? 1 : rules[rule].value(m, T))
  return { value: T(n), formula: rules[rule].exact(n) }
}

function run(input: Task) {
  const r = rules[input.rule]
  const sizes = Array.from({ length: lg(input.n) + 1 }, (_, i) => 2 ** i)
  const lines: string[] = []
  // The longest line decides the size of the letters in all of them.
  const wide = Math.max(7 + r.lines[0].length, 2 + r.lines[1].length, 2 + r.lines[2].length, 16 + r.pattern.length, 2 + r.stop.length + r.insert.length, 7 + r.proof[0].length, 8 + r.proof[1].length)
  let table = 0
  const { step, frames } = recorder([], (): State => ({
    lines: lines.slice(), now: table ? -1 : lines.length - 1, wide,
    board: table ? {
      id: 't', title: 'does the formula fit?', rows: ['n', 'recurrence', 'formula'],
      cells: [sizes.map(n => ({ text: String(n), tone: 'dim' })), sizes.map(n => ({ text: String(solve({ ...input, n }).value), tone: 'look' })), sizes.map(n => (table > 1 ? { text: String(solve({ ...input, n }).formula), tone: 'done' } : { text: '', open: true }))],
    } : null,
  }))
  const add = (text: string) => lines.push(text)
  add(`T(n) = ${r.lines[0]}`)
  step(0, `This is a recurrence: the time T(n) is explained by the time for a smaller input. ${r.from} One item takes T(1) = 1 step.`)
  add(`     = ${r.lines[1]}`)
  step(1, `Iteration: put the rule into itself. ${r.lines[0].includes('n/2') ? 'Replace T(n/2) by the same rule for n/2.' : 'Replace T(n − 1) by the same rule for n − 1.'}`)
  add(`     = ${r.lines[2]}`)
  step(1, 'Do it once more. Now you can see how the numbers change from line to line.')
  add(`after k rounds: ${r.pattern}`)
  step(2, 'Write down what the line looks like after k rounds. This is the pattern.')
  add(`${r.stop}: ${r.insert}`)
  step(3, `We may stop when only T(1) is left. That happens for ${r.stop}. Put this in, and use T(1) = 1.`)
  add(`T(n) = ${r.closed}`)
  step(4, `The sum is ${r.closed}. So T(n) = Θ(${r.grows}): ${r.why}.`)
  add(`guess: ${r.proof[0]}`)
  step(5, `Substitution proves it. Suppose that the formula is right for the smaller input: ${r.proof[0]}.`)
  add(`put in: ${r.proof[1]}`)
  step(6, `Put this into the rule for T(n): ${r.proof[1]}${r.name === '2T(n/2) + n' ? ` = ${r.closed}` : ''}. So the formula is right for n, too. With T(1) = 1 it is right for all sizes.`)
  table = 1
  step(7, `Let us check with numbers. Follow the rule step by step from T(1) = 1 up to T(${input.n}) = ${solve(input).value.toLocaleString('en-GB')}.`)
  table = 2
  step(7, `The formula ${r.closed} gives the same numbers, and at once: ${solve(input).formula.toLocaleString('en-GB')} for n = ${input.n}.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const wide = box.w > box.h * 1.6
  const small = box.h < 200
  const [text, side] = wide ? halves(box, 0.56) : halves(box, 0.68)
  const h = Math.min(32, (text.h - 6) / 8)
  const top = text.y + (text.h - 8 * h) / 2
  const w = Math.min(text.w - 12, 420)
  return [
    ...s.lines.map((t, i): Shape => ({ id: `l${i}`, kind: 'box', x: text.x + text.w / 2, y: top + (i + 0.5) * h, w, h: h - 4, r: 5, tone: i === s.now ? 'look' : i === 5 ? 'done' : 'dim', text: t.trim(), size: Math.min(15, h * 0.58, (w - 10) / (s.wide * 0.5)) })),
    ...(s.board ? drawBoards({ ways: [[[s.board]]] }, box, small ? side : { ...side, x: side.x + 2, w: side.w - 6 }) : []),
  ]
}

const topic: Topic<Task, State> = {
  slug: 'recurrences-substitution-and-iteration',
  title: 'Recurrences',
  input: { kind: 'text', min: 4, max: 16, phoneMax: 16 },
  text: {
    fields: [['T(n) =', rules.map(r => r.name)], ['Check up to n =', ['4', '8', '16']]],
    samples: [['2T(n/2) + n', '16'], ['T(n − 1) + n', '16'], ['T(n/2) + 1', '16'], ['2T(n − 1) + 1', '16'], ['T(n/2) + n', '8'], ['2T(n/2) + 1', '16']],
    read: ([name, n]) => ({ rule: Math.max(0, rules.findIndex(r => r.name === name)), n: Number(n) || 16 }),
    show: ({ rule, n }) => [rules[rule].name, String(n)],
  },
  start: { rule: 5, n: 16 },
  legend: [['look', 'New line'], ['done', 'Result']],
  pseudo: [
    'T(n) = the given rule, T(1) = 1',
    '  iteration: put the rule into itself',
    '  find the pattern after k rounds',
    '  choose k so that only T(1) is left',
    '  add everything up: the formula',
    '  substitution: guess it for smaller n',
    '  put it in: it must be right for n',
    '  check it with small numbers',
  ],
  tall: true,
  run,
  draw,
}
export default topic
