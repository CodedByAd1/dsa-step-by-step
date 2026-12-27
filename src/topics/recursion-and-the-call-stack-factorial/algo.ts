import type { Box, Shape, Topic } from '../../engine/types.ts'
import { drawCalls } from '../../engine/calls.ts'
import type { Item } from '../../engine/cells.ts'
import { plural, recorder } from '../../engine/record.ts'

interface State { calls: Item[]; room: number; sum: string }

function run(n: number) {
  const calls: Item[] = []
  const room = Math.max(1, n)
  /** What is known of the answer so far. */
  let sum = `${n}! = ?`
  const { step, counts, frames } = recorder(['Calls', 'Multiplications'], (): State => ({ calls: calls.map(c => ({ ...c })), room, sum }))
  step(0, `${n < 2 ? `${n}! is 1 by definition` : `${n}! means ${Array.from({ length: Math.min(n, 4) }, (_, i) => n - i).join(' × ')}${n > 4 ? ' × … × 1' : ''}`}. Let us work it out with a function that calls itself.`)
  const factorial = (k: number): number => {
    const call: Item = { id: String(k), text: `factorial(${k})`, tone: 'look' }
    if (calls.length) calls.at(-1)!.tone = 'focus'
    calls.push(call)
    counts.Calls++
    const waiting = Array.from({ length: n - k }, (_, i) => n - i)
    if (k < 2) {
      call.text = `factorial(${k}) = 1`
      call.tone = 'done'
      sum = `${n}! = ${[...waiting, 1].join(' × ')}`
      step(1, `factorial(${k}) is known: it is 1. This is the base case. It makes no new call, so the pile stops growing.`)
      return 1
    }
    call.text = `factorial(${k}) = ${k} × ?`
    sum = `${n}! = ${[...waiting, k].join(' × ')} × ?`
    step(2, `factorial(${k}) needs factorial(${k - 1}) before it can multiply. So it has to wait, and the computer puts it on the call stack.`)
    const smaller = factorial(k - 1)
    calls.pop()
    const value = k * smaller
    counts.Multiplications++
    call.text = `factorial(${k}) = ${value}`
    call.tone = 'done'
    sum = `${n}! = ${[...waiting, value].join(' × ')}`
    step(3, `factorial(${k - 1}) is finished and leaves the pile. It returned ${smaller}, so factorial(${k}) can go on: ${k} × ${smaller} = ${value}.`)
    return value
  }
  const answer = factorial(n)
  sum = `${n}! = ${answer}`
  step(3, `The answer is ${answer}. At most, ${plural(room, 'call')} lay on the pile at the same time. Each one takes memory, so a function that never reaches its base case crashes with a stack overflow.`)
  return frames
}

function draw({ calls, room, sum }: State, box: Box): Shape[] {
  return [
    { id: 'sum', kind: 'text', x: box.w / 2, y: 15, tone: 'ink', text: sum, size: Math.min(18, (box.w - 12) / (sum.length * 0.56)) },
    ...drawCalls(calls, room, { x: 0, y: 26, w: box.w, h: box.h - 26 }, 'call stack, the newest call on top'),
  ]
}

const topic: Topic<number, State> = {
  slug: 'recursion-and-the-call-stack-factorial',
  title: 'Recursion and the call stack',
  input: { kind: 'text', min: 0, max: 10, phoneMax: 8 },
  text: {
    fields: ['Factorial of'],
    samples: [['3'], ['7'], ['1'], ['10'], ['4']],
    read([text], max) {
      const n = /^\s*\d{1,2}\s*$/.test(text) ? Number(text) : -1
      return n < 0 || n > max ? `Choose a whole number from 0 to ${max}.` : n
    },
    show: n => [String(n)],
  },
  start: 5,
  legend: [['look', 'Running'], ['focus', 'Waiting'], ['done', 'Has its value']],
  pseudo: [
    'factorial(n)',
    '  if n < 2, return 1',
    '  smaller = factorial(n - 1)',
    '  return n * smaller',
  ],
  tall: true,
  run,
  draw,
}
export default topic
