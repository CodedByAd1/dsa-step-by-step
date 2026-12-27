import type { Box, Shape, Tone, Topic } from '../../engine/types.ts'
import { drawCalls } from '../../engine/calls.ts'
import type { Item } from '../../engine/cells.ts'
import { drawRows } from '../../engine/network.ts'
import { plural, recorder } from '../../engine/record.ts'
import { drawTree, type TreeDot } from '../../engine/tree.ts'

interface Call { id: string; n: number; up?: Call; left?: Call; right?: Call; depth: number; order: number; tone: Tone; value?: number }
interface State { dots: TreeDot[]; columns: number; levels: number; stack: Item[] }

function plan(n: number) {
  let made = 0
  let order = 0
  const grow = (n: number, depth: number, up?: Call): Call => {
    const c: Call = { id: String(made++), n, up, depth, order: 0, tone: 'look' }
    if (n > 1) c.left = grow(n - 1, depth + 1, c)
    c.order = order++
    if (n > 1) c.right = grow(n - 2, depth + 1, c)
    return c
  }
  return { root: grow(n, 0), size: made }
}

function run(n: number) {
  const { root, size } = plan(n)
  const seen: Call[] = []
  const stack: Call[] = []
  const { step, counts, frames } = recorder(['Calls', 'Most on the stack'], (): State => ({
    dots: seen.map(c => ({ id: c.id, text: String(c.n), tag: c.value === undefined ? undefined : `= ${c.value}`, order: c.order, depth: c.depth, parent: c.up?.id, tone: c.tone })),
    columns: size, levels: n - 1,
    stack: stack.map(c => ({ id: c.id, text: `fib(${c.n})`, tone: c.tone })),
  }))
  const visit = (c: Call): number => {
    if (c.up) c.up.tone = 'focus'
    seen.push(c)
    stack.push(c)
    counts.Calls++
    counts['Most on the stack'] = Math.max(counts['Most on the stack'], stack.length)
    if (c.n < 2) {
      c.value = c.n
      c.tone = 'done'
      step(1, `Call ${counts.Calls}: fib(${c.n}) is ${c.n}. This is a base case, so it returns at once and leaves the stack.`)
      stack.pop()
      return c.n
    }
    step(2, `Call ${counts.Calls}: fib(${c.n}) needs two smaller answers. It calls fib(${c.n - 1}) first and waits on the stack until that is completely finished.`)
    const a = visit(c.left!)
    c.tone = 'look'
    step(3, `Back in fib(${c.n}): fib(${c.n - 1}) returned ${a}. Only now does fib(${c.n}) make its second call, fib(${c.n - 2}).`)
    const b = visit(c.right!)
    c.value = a + b
    c.tone = 'done'
    step(4, `Back in fib(${c.n}): fib(${c.n - 2}) returned ${b}. Now ${a} + ${b} = ${c.value} goes back to ${c.up ? `fib(${c.up.n})` : 'whoever asked'}.`)
    stack.pop()
    return c.value
  }
  const answer = visit(root)
  step(4, `fib(${n}) = ${answer}. It took ${plural(size, 'call')}, but never more than ${counts['Most on the stack']} were on the stack at once. The tree shows every call, the stack only one path through it.`)
  return frames
}

function draw(s: State, box: Box): Shape[] {
  const fit = { columns: s.columns, levels: s.levels, largest: 17 }
  if (box.w > box.h * 1.6) {
    const w = Math.min(200, box.w * 0.27)
    return [...drawTree(s.dots, { x: 6, y: 0, w: box.w - w - 6, h: box.h }, fit), ...drawCalls(s.stack, s.levels + 1, { x: box.w - w, y: 0, w, h: box.h })]
  }
  // A phone is too narrow for both side by side, so the stack lies on its side.
  return [...drawTree(s.dots, { x: 6, y: 0, w: box.w - 12, h: box.h - 52 }, fit), ...drawRows([{ name: 'call stack, the newest call on the right', items: s.stack, room: s.levels + 1, chars: 5 }], { x: 0, y: box.h - 52, w: box.w, h: 52 })]
}

const topic: Topic<number, State> = {
  slug: 'recursion-fibonacci',
  title: 'Recursion: Fibonacci',
  input: { kind: 'text', min: 2, max: 6, phoneMax: 5 },
  text: {
    fields: ['Fibonacci number'],
    samples: [['3'], ['5'], ['2'], ['6'], ['4']],
    read([text], max) {
      const n = /^\s*\d{1,2}\s*$/.test(text) ? Number(text) : 0
      return n < 2 || n > max ? `Every call is drawn, so choose a whole number from 2 to ${max}.` : n
    },
    show: n => [String(n)],
  },
  start: 4,
  legend: [['look', 'Running'], ['focus', 'Waiting'], ['done', 'Finished']],
  pseudo: [
    'fib(n)',
    '  if n < 2, return n',
    '  a = fib(n - 1)',
    '  b = fib(n - 2)',
    '  return a + b',
  ],
  tall: true,
  run,
  draw,
}
export default topic
