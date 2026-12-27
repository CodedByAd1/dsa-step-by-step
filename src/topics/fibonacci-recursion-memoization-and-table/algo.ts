import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawGrid, type Grid } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

const WAYS = ['Plain recursion', 'With memory', 'Table'] as const
export interface Fib { n: number; way: typeof WAYS[number] }
interface Call { id: string; n: number; left?: Call; right?: Call; up?: Call; depth: number; order: number; tone: Tone; value?: number }
interface State { dots: TreeDot[]; columns: number; levels: number; grid?: Grid }

/** Every call that plain recursion makes, and with memory the calls that are left. */
function plan(n: number, memory: boolean) {
  const calls: Call[] = []
  const known = new Set<number>()
  let order = 0
  const grow = (n: number, depth: number, up?: Call): Call => {
    const c: Call = { id: String(calls.length), n, up, depth, order: 0, tone: 'look' }
    calls.push(c)
    const deeper = n > 1 && !(memory && known.has(n))
    if (deeper) c.left = grow(n - 1, depth + 1, c)
    c.order = order++
    if (deeper) c.right = grow(n - 2, depth + 1, c)
    known.add(n)
    return c
  }
  return { root: grow(n, 0), size: calls.length }
}
const drawnTo = (max: number) => (max >= 20 ? 6 : 5)
/** How many times plain recursion calls fib(k) on the way to fib(n). */
const timesCalled = (n: number, k: number): number => (n === k ? 1 : n < 2 ? 0 : timesCalled(n - 1, k) + timesCalled(n - 2, k))

function run({ n, way }: Fib) {
  if (way === 'Table') return table(n)
  const memory = way === 'With memory'
  const { root, size } = plan(n, memory)
  const seen: Call[] = []
  const known = new Map<number, number>()
  let read = -1
  let fresh = -1
  const { step, counts, frames } = recorder(['Calls', 'Additions'], (): State => ({
    dots: seen.map(c => ({ id: c.id, text: String(c.n), tag: c.value === undefined ? undefined : `= ${c.value}`, order: c.order, depth: c.depth, parent: c.up?.id, tone: c.tone })),
    columns: size,
    levels: n - 1,
    grid: memory ? {
      name: 'memory', rows: [''], cols: Array.from({ length: n + 1 }, (_, i) => String(i)), most: [34, 28],
      cells: [Array.from({ length: n + 1 }, (_, i) => (known.has(i) ? { text: String(known.get(i)), tone: i === read || i === fresh ? 'move' as const : 'done' as const } : { text: '', open: true }))],
    } : undefined,
  }))

  const visit = (c: Call): number => {
    seen.push(c)
    counts.Calls++
    if (c.up) c.up.tone = 'focus'
    const again = known.has(c.n) && c.n > 1
    if (!c.left) {
      c.value = known.get(c.n) ?? c.n
      if (c.n > 1) {
        read = c.n
        c.tone = 'move'
        step(2, `fib(${c.n}) is needed again, but the memory already holds ${c.value}. Read it, and make no new calls.`)
        read = -1
      } else {
        if (memory && !known.has(c.n)) fresh = c.n
        known.set(c.n, c.n)
        step(1, `fib(${c.n}) is ${c.n}. We know this without any work.`)
        fresh = -1
      }
      if (c.n < 2) c.tone = 'done'
      return c.value
    }
    if (again) c.tone = 'red'
    step(memory ? 3 : 2, again
      ? `fib(${c.n}) is needed again. We had the answer before, but nobody wrote it down, so all of its calls are made once more.`
      : `fib(${c.n}) is fib(${c.n - 1}) + fib(${c.n - 2}). Work out fib(${c.n - 1}) first. fib(${c.n}) has to wait.`)
    const a = visit(c.left)
    const b = visit(c.right!)
    c.value = a + b
    c.tone = 'look'
    known.set(c.n, c.value)
    fresh = memory ? c.n : -1
    counts.Additions++
    step(memory ? 3 : 2, `Both parts of fib(${c.n}) are known: ${a} + ${b} = ${c.value}.${memory ? ' Write it into the memory.' : ''}`)
    fresh = -1
    c.tone = again ? 'red' : 'done'
    return c.value
  }
  const answer = visit(root)
  const calls = plural(size, 'call')
  const most = Array.from({ length: n - 1 }, (_, i) => i + 2).reduce((p, k) => (timesCalled(n, k) >= timesCalled(n, p) ? k : p), 2)
  step(memory ? 4 : 0, memory
    ? `fib(${n}) = ${answer}, with ${calls}. Plain recursion needs ${plan(n, false).size}. For fib(30) it is 59 calls against 2,692,537.`
    : `fib(${n}) = ${answer}, with ${calls}. ${timesCalled(n, most) > 1 ? `fib(${most}) alone was worked out ${timesCalled(n, most)} times.` : ''} Now choose “With memory” and see how many calls are left.`)
  return frames
}

function table(n: number) {
  const f: number[] = []
  let tones: Record<number, Tone> = {}
  const { step, counts, frames } = recorder(['Additions'], (): State => ({
    dots: [], columns: 0, levels: 0,
    grid: {
      rows: ['fib'], cols: Array.from({ length: n + 1 }, (_, i) => String(i)), most: [56, 46],
      cells: [Array.from({ length: n + 1 }, (_, i) => (i < f.length ? { text: String(f[i]), tone: tones[i] ?? 'done' } : { text: '', open: true }))],
    },
  }))
  f.push(0, 1)
  step(1, 'Write down what we know: fib(0) = 0 and fib(1) = 1. From here on, no call is needed.')
  for (let i = 2; i <= n; i++) {
    f.push(f[i - 1] + f[i - 2])
    counts.Additions++
    tones = { [i]: 'look', [i - 1]: 'move', [i - 2]: 'move' }
    step(3, `fib(${i}) is the sum of the two cells before it: ${f[i - 1]} + ${f[i - 2]} = ${f[i]}.`)
  }
  tones = {}
  step(4, `fib(${n}) = ${f[n]}, after only ${plural(n - 1, 'addition')}. Filling a table from the smallest case up is called bottom-up dynamic programming.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const all = { x: 0, y: 0, w: box.w, h: box.h }
  if (!s.dots.length) return drawGrid(s.grid!, all)
  // The tree leans to the left as it goes down, so its upper left corner is free.
  return [...drawTree(s.dots, { ...all, x: 6, w: box.w - 12 }, { columns: s.columns, levels: s.levels, largest: 17 }), ...(s.grid ? drawGrid(s.grid, { x: 4, y: 0, w: Math.min(290, box.w * 0.52), h: 72 }) : [])]
}

const topic: Topic<Fib, State> = {
  slug: 'fibonacci-recursion-memoization-and-table',
  title: 'Fibonacci in three ways',
  input: { kind: 'text', min: 2, max: 20, phoneMax: 12 },
  text: {
    fields: ['Which number', ['Method', [...WAYS]]],
    samples: [['5', 'With memory'], ['12', 'Table'], ['4', 'Plain recursion'], ['6', 'Plain recursion'], ['6', 'With memory'], ['20', 'Table']],
    read([text, way], max) {
      const n = /^\s*\d{1,2}\s*$/.test(text) ? Number(text) : 0
      if (n < 2 || n > max) return `Choose a whole number from 2 to ${max}.`
      const most = way === 'Table' ? max : drawnTo(max)
      return n <= most ? { n, way: way as Fib['way'] } : `${way} draws every call, so choose a number up to ${most} here. The table goes up to ${max}.`
    },
    show: ({ n, way }) => [String(n), way],
  },
  start: { n: 5, way: 'Plain recursion' },
  legend: [['look', 'Now'], ['focus', 'Waiting'], ['done', 'Known'], ['move', 'Read back'], ['red', 'Again']],
  pseudo: ({ way }) => way === 'Plain recursion' ? [
    'fib(n)',
    '  if n < 2, return n',
    '  return fib(n - 1) + fib(n - 2)',
  ] : way === 'With memory' ? [
    'fib(n)',
    '  if n < 2, return n',
    '  if memory[n] is filled, return it',
    '  memory[n] = fib(n - 1) + fib(n - 2)',
    '  return memory[n]',
  ] : [
    'fib(n)',
    '  table[0] = 0, table[1] = 1',
    '  for i = 2 to n',
    '    table[i] = table[i - 1] + table[i - 2]',
    '  return table[n]',
  ],
  tall: true,
  run,
  draw,
}
export default topic
