import type { Topic } from '../../engine/types.ts'
import { brief, type Chart, drawChart, nice } from '../../engine/chart.ts'
import { recorder } from '../../engine/record.ts'

/** Its value, and how it grows: first by 2ⁿ, then by the power of n, then by the logarithm. */
type Fn = { at(n: number): number; order: [number, number, number] }
const log = Math.log2
const steps: Record<string, Fn> = {
  '3n + 10': { at: n => 3 * n + 10, order: [0, 1, 0] },
  '2n² + 5n': { at: n => 2 * n * n + 5 * n, order: [0, 2, 0] },
  'n log₂ n + 4n': { at: n => n * log(n) + 4 * n, order: [0, 1, 1] },
  '100 log₂ n': { at: n => 100 * log(n), order: [0, 0, 1] },
  'n³ / 10': { at: n => n ** 3 / 10, order: [0, 3, 0] },
  '2ⁿ': { at: n => 2 ** n, order: [1, 0, 0] },
}
const yards: Record<string, Fn> = {
  1: { at: () => 1, order: [0, 0, 0] },
  'log₂ n': { at: log, order: [0, 0, 1] },
  n: { at: n => n, order: [0, 1, 0] },
  'n log₂ n': { at: n => n * log(n), order: [0, 1, 1] },
  'n²': { at: n => n * n, order: [0, 2, 0] },
  'n³': { at: n => n ** 3, order: [0, 3, 0] },
  '2ⁿ': steps['2ⁿ'],
}
export interface Pair { f: string; g: string }
/** Below 0 if f grows more slowly than g, 0 if both grow alike. */
export function compare({ f, g }: Pair) {
  const [p, q] = [steps[f].order, yards[g].order]
  const i = p.findIndex((v, k) => v !== q[k])
  return i < 0 ? 0 : p[i] - q[i]
}
const LAST = 1000
/** The first n from which on this holds for all sizes that we try. */
function since(holds: (n: number) => boolean) {
  let n = LAST
  while (n > 0 && holds(n)) n--
  return n + 1
}
const constant = (list: [number, string][], holds: (c: number, n: number) => boolean) => {
  const tried = list.map(([c, name]) => ({ c, name, from: since(n => holds(c, n)) }))
  return tried.find(t => t.from <= 12) ?? tried.reduce((a, b) => (b.from < a.from ? b : a))
}
export function bounds({ f, g }: Pair) {
  const [F, G] = [steps[f].at, yards[g].at]
  const order = compare({ f, g })
  return {
    upper: order > 0 ? null : constant([1, 2, 3, 4, 5, 10, 20, 50, 100].map(c => [c, String(c)]), (c, n) => F(n) <= c * G(n) * (1 + 1e-9)),
    lower: order < 0 ? null : constant([1, 2, 3, 4, 5, 10].map(c => [1 / c, c > 1 ? `1/${c}` : '1']), (c, n) => F(n) * (1 + 1e-9) >= c * G(n)),
  }
}

function run(input: Pair) {
  const { f, g } = input
  const [F, G] = [steps[f].at, yards[g].at]
  const { upper, lower } = bounds(input)
  const right = Math.max(10, 2 * Math.max(upper?.from ?? 0, lower?.from ?? 0))
  const curve = (h: (n: number) => number) => Array.from({ length: right }, (_, i): [number, number] => [i + 1, h(i + 1)])
  const other = Math.max(G(right), (upper?.c ?? 0) * G(right), (lower?.c ?? 0) * G(right))
  const top = nice(Math.max(4, Math.min(Math.max(F(right), other), 3 * F(right), 3 * other)))
  const over = upper && upper.c !== 1 ? `${upper.name} · g(n)` : 'g(n)'
  const under = lower && lower.c !== 1 ? `${lower.name} · g(n)` : 'g(n)'
  let show: 'plain' | 'over' | 'under' | 'both' = 'plain'
  const { step, frames } = recorder([], (): Chart => {
    const o = show === 'over' || show === 'both' ? upper : null
    const u = show === 'under' || show === 'both' ? lower : null
    const from = Math.max(o?.from ?? 0, u?.from ?? 0)
    const same = o && u && o.c === u.c
    return {
      left: 1, right, top,
      key: [{ text: `f(n) = ${f}`, tone: 'move' }, ...(o || u ? [] : [{ text: `g(n) = ${g}`, tone: 'focus' as const }]), ...(o ? [{ text: over, tone: 'red' as const }] : []), ...(u && !same ? [{ text: under, tone: 'done' as const }] : [])],
      xs: Array.from({ length: right }, (_, i) => i + 1).filter(n => n === 1 || n % Math.ceil(right / 10) === 0).map(n => ({ at: n, text: n === right ? `n = ${n}` : String(n) })),
      lines: [
        ...(o || u ? [] : [{ id: 'g', points: curve(G), tone: 'focus' as const }]),
        ...(o ? [{ id: 'over', points: curve(n => o.c * G(n)), tone: 'red' as const, dash: true }] : []),
        ...(u && !same ? [{ id: 'under', points: curve(n => u.c * G(n)), tone: 'done' as const, dash: true }] : []),
        { id: 'f', points: curve(F), tone: 'move', width: 4 },
      ],
      walls: o || u ? [{ id: 'n0', at: from, text: `n₀ = ${from}`, tone: 'look' }] : [],
    }
  })
  const share = [10, 100, 1000].map(n => brief(F(n) / G(n)))
  const ratio = `f(n) / g(n) is ${share[0]} for n = 10, ${share[1]} for n = 100 and ${share[2]} for n = 1000`
  step(0, `A program takes f(n) = ${f} steps for n items. How does that grow, compared with g(n) = ${g}? Small inputs and fixed factors do not matter, only large n.`)
  step(0, `Divide the two: ${ratio}. ${compare(input) > 0 ? 'This grows without end, so f grows faster.' : compare(input) < 0 ? 'This comes close to 0, so g grows faster.' : 'This settles down at a fixed number, so both grow alike.'}`)
  if (upper) {
    show = 'over'
    step(1, `O means “not faster than”. We need a factor c so that c · g(n) stays above f(n) from some n₀ on. c = ${upper.name} works from n₀ = ${upper.from} on. So f(n) = O(${g}).`)
  } else step(1, `O means “not faster than”. Is there a factor c so that c · g(n) stays above f(n)? No. The ratio passes every c at some point. So f(n) is not O(${g}).`)
  if (lower) {
    show = 'under'
    step(2, `Ω means “not slower than”. We need a factor c so that c · g(n) stays below f(n). c = ${lower.name} works from n₀ = ${lower.from} on. So f(n) = Ω(${g}).`)
  } else {
    show = 'plain'
    step(2, `Ω means “not slower than”. Is there a factor c so that c · g(n) stays below f(n)? No. The ratio falls below every c at some point. So f(n) is not Ω(${g}).`)
  }
  show = 'both'
  if (upper && lower) step(3, `Both are true, so f(n) = Θ(${g}). From n₀ = ${Math.max(upper.from, lower.from)} on, f(n) runs between ${under} and ${over}${upper.c === lower.c ? ', which are the same here' : ''}. Both grow alike.`)
  else if (upper) step(3, `Only O is true, so f(n) is not Θ(${g}). f grows more slowly than g. With large inputs, a program with f(n) steps is better.`)
  else step(3, `Only Ω is true, so f(n) is not Θ(${g}). f grows faster than g. With large inputs, a program with g(n) steps is better.`)
  return frames
}

const topic: Topic<Pair, Chart> = {
  slug: 'growth-of-functions-o-omega-and-theta',
  title: 'Growth of functions: O, Ω and Θ',
  input: { kind: 'text', min: 1, max: 1, phoneMax: 1 },
  text: {
    fields: [['f(n), the steps', Object.keys(steps)], ['g(n), to compare', Object.keys(yards)]],
    samples: [['3n + 10', 'n'], ['100 log₂ n', 'n'], ['2ⁿ', 'n³'], ['2n² + 5n', 'n²'], ['n log₂ n + 4n', 'n²'], ['n³ / 10', 'n²']],
    read: ([f, g]) => ({ f: steps[f] ? f : '3n + 10', g: yards[g] ? g : 'n' }),
    show: ({ f, g }) => [f, g],
  },
  start: { f: '2n² + 5n', g: 'n²' },
  legend: [['move', 'f(n)'], ['focus', 'g(n)'], ['red', 'Above f'], ['done', 'Below f']],
  pseudo: [
    'compare(f, g)',
    '  O: f(n) ≤ c · g(n) for all n ≥ n₀',
    '  Ω: f(n) ≥ c · g(n) for all n ≥ n₀',
    '  Θ: both O and Ω are true',
  ],
  tall: true,
  run,
  draw: (s, box) => drawChart(s, { x: 0, y: 0, ...box }),
}
export default topic
