import type { Frame, Tone } from './types.ts'
import type { Desk, Item } from './cells.ts'
import { isOperator } from './parse.ts'
import { recorder } from './record.ts'

const rank = (s: string) => (s === '^' ? 3 : s === '*' || s === '/' ? 2 : isOperator(s) ? 1 : 0)
const mirror = (s: string) => (s === '(' ? ')' : s === ')' ? '(' : s)

/**
 * Turns an infix expression into postfix or prefix with one stack.
 * Prefix is the same walk over the reversed expression, and its pseudocode has one more line at each end.
 */
export function convert(tokens: string[], prefix: boolean): Frame<Desk>[] {
  const L = prefix ? 1 : 0
  let row: Item[] = tokens.map((text, i) => ({ id: String(i), text }))
  const away: string[] = []
  const stack: Item[] = []
  let out: Item[] = []
  let marks: Record<string, Tone> = {}
  const tinted = (items: Item[]) => items.map(i => ({ ...i, tone: marks[i.id] ?? 'idle' }))
  const rec = recorder(['Pushes', 'Pops'], (): Desk => ({ row: tinted(row), away: away.slice(), stack: tinted(stack), room: 0, out: tinted(out) }))
  const say = (line: number, note: string, tones: typeof marks = {}) => {
    marks = tones
    rec.step(line, note)
  }
  const top = () => stack.at(-1)
  const read = () => out.map(i => i.text).join(' ')
  const pop = () => {
    rec.counts.Pops++
    return stack.pop()!
  }

  say(0, prefix ? 'Infix puts an operator between its two values. Prefix puts it before them, and then no brackets are needed.' : 'Infix puts an operator between its two values. Postfix puts it after them, and then no brackets are needed.')
  if (prefix) {
    row = row.map(i => ({ id: i.id, text: mirror(i.text) })).reverse()
    say(1, 'Turn the expression round, and swap each ( with ). Now the postfix method can do the work.')
  }
  for (const item of row) {
    const c = item.text
    const mine = { [item.id]: 'look' as Tone }
    if (c === '(') {
      away.push(item.id)
      stack.push(item)
      rec.counts.Pushes++
      say(3 + L, 'Read (. Push it. It marks where this group begins.', { [item.id]: 'move' })
    } else if (c === ')') {
      say(4 + L, 'Read ). This group ends here, so its operators must leave the stack.', mine)
      while (top()!.text !== '(') {
        const op = pop()
        out.push(op)
        say(5 + L, `Pop ${op.text} to the output.`, { ...mine, [op.id]: 'move' })
      }
      pop()
      away.push(item.id)
      say(6 + L, 'Now ( is on top. Pop it and drop both brackets. The output does not need them.')
    } else if (!isOperator(c)) {
      away.push(item.id)
      out.push(item)
      say(2 + L, `Read ${c}. It is a value, so it goes straight to the output.`, { [item.id]: 'move' })
    } else {
      const first = top()
      const goes = () => {
        const t = top()?.text
        return !!t && (rank(t) > rank(c) || (rank(t) === rank(c) && (c === '^') === prefix))
      }
      say(8 + L, !first ? `Read ${c}. The stack is empty, so nothing has to leave.`
        : first.text === '(' ? `Read ${c}. A ( is on top, so nothing has to leave.`
        : goes() ? `Read ${c}. On top is ${first.text}, which ${rank(first.text) > rank(c) ? `is stronger than ${c}` : 'is just as strong and comes first'}, so ${first.text} must leave.`
        : `Read ${c}. On top is ${first.text}, which ${rank(first.text) < rank(c) ? `is weaker than ${c}` : 'is just as strong but has to wait'}, so it stays.`, { ...mine, ...(first && { [first.id]: 'look' }) })
      while (goes()) {
        const op = pop()
        out.push(op)
        say(9 + L, `Pop ${op.text} to the output.`, { ...mine, [op.id]: 'move' })
      }
      away.push(item.id)
      stack.push(item)
      rec.counts.Pushes++
      say(10 + L, `Push ${c}. It waits for its second value.`, { [item.id]: 'move' })
    }
  }
  while (stack.length) {
    const op = pop()
    out.push(op)
    say(11 + L, `Everything has been read. Pop ${op.text} to the output.`, { [op.id]: 'move' })
  }
  if (prefix) out = out.slice().reverse()
  say(prefix ? 13 : 12, prefix ? `Turn the output round. The prefix form is ${read()}.` : `The stack is empty. The postfix form is ${read()}.`, Object.fromEntries(out.map(i => [i.id, 'done' as Tone])))

  const room = Math.max(...rec.frames.map(f => f.state.stack.length))
  for (const f of rec.frames) f.state.room = room
  return rec.frames
}

/** The middle of the pseudocode, which both directions share. */
export const convertCode = (tie: string) => [
  '    if c is a value, append c to output',
  "    else if c = '(', push(c)",
  "    else if c = ')'",
  "      while top != '(', pop to output",
  '      pop()',
  '    else',
  `      while rank(top) > rank(c), or equal and c ${tie} '^'`,
  '        pop to output',
  '      push(c)',
  '  while stack is not empty, pop to output',
]
