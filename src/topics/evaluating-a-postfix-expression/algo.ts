import type { Tone, Topic } from '../../engine/types.ts'
import { drawDesk, type Desk, type Item } from '../../engine/cells.ts'
import { isOperator, parsePostfix } from '../../engine/parse.ts'
import { recorder } from '../../engine/record.ts'

/** At most two decimals, so that it fits on the stage. The calculation itself keeps every digit. */
const written = (n: number) => (Math.abs(n) >= 1e6 ? n.toExponential(1).replace('e+', 'e') : String(Number(n.toFixed(2)))).replace('-', '−')
const work: Record<string, (a: number, b: number) => number> = {
  '+': (a, b) => a + b, '-': (a, b) => a - b, '*': (a, b) => a * b, '/': (a, b) => a / b, '^': (a, b) => a ** b,
}

function run(tokens: string[]) {
  const row: Item[] = tokens.map((text, i) => ({ id: String(i), text }))
  const away: string[] = []
  const stack: (Item & { value: number })[] = []
  let marks: Record<string, Tone> = {}
  let words = ''
  const tinted = (items: Item[]) => items.map(({ id, text }) => ({ id, text, tone: marks[id] ?? 'idle' }))
  const rec = recorder(['Pushes', 'Pops'], (): Desk => ({ row: tinted(row), away: away.slice(), stack: tinted(stack), room: 0, words }))
  const say = (line: number, note: string, tones: typeof marks = {}) => {
    marks = tones
    rec.step(line, note)
  }
  const finish = () => {
    const room = Math.max(...rec.frames.map(f => f.state.stack.length))
    for (const f of rec.frames) f.state.room = room
    return rec.frames
  }

  say(0, 'In postfix, each operator comes after its two values. One walk from left to right is enough, and no rules about order are needed.')
  for (const item of row) {
    const c = item.text
    if (!isOperator(c)) {
      words = ''
      away.push(item.id)
      stack.push({ ...item, value: Number(c) })
      rec.counts.Pushes++
      say(2, `Read ${c}. It is a number, so push it.`, { [item.id]: 'move' })
      continue
    }
    const [a, b] = stack.slice(-2)
    words = ''
    say(3, `Read ${c}. It works on the top two numbers, ${a.text} and ${b.text}.`, { [item.id]: 'look', [a.id]: 'look', [b.id]: 'look' })
    stack.length -= 2
    rec.counts.Pops += 2
    words = `${a.text} ${c} ${b.text}`
    const both = `Pop both. ${b.text} comes off first, so it is the second value: ${words}.`
    say(4, both, { [item.id]: 'look' })
    const value = work[c](a.value, b.value)
    if (!Number.isFinite(value)) {
      const why = c === '/' ? `${a.text} divided by 0 has no answer` : 'This has no answer that a computer can hold'
      words = 'no answer'
      say(5, `${why}, so the work stops here.`, { [item.id]: 'move' })
      return finish()
    }
    const result = { id: `r${item.id}`, text: written(value), value }
    away.push(item.id)
    stack.push(result)
    rec.counts.Pushes++
    words += ` = ${result.text}`
    say(5, `${words}. Push the result, ${result.text}, because a later operator may need it.`, { [result.id]: 'move' })
  }
  words = `answer: ${stack[0].text}`
  say(6, `Everything has been read, and one number is left. The answer is ${stack[0].text}.`, { [stack[0].id]: 'done' })
  return finish()
}

const topic: Topic<string[], Desk> = {
  slug: 'evaluating-a-postfix-expression',
  title: 'Evaluating a postfix expression',
  input: { kind: 'text', min: 1, max: 15, phoneMax: 11 },
  text: {
    fields: ['Postfix expression'],
    samples: [['5 3 + 8 2 - *'], ['6 2 3 + * 4 -'], ['20 4 / 3 2 ^ +'], ['2 3 2 ^ ^'], ['7 2 / 1 -'], ['9 3 3 - /']],
    read: ([text], max) => parsePostfix(text, max),
    show: tokens => [tokens.join(' ')],
  },
  start: ['5', '3', '+', '8', '2', '-', '*'],
  tall: true,
  legend: [['look', 'Being used'], ['move', 'Just pushed'], ['done', 'Answer']],
  pseudo: [
    'evaluate(postfix)',
    '  for each symbol c in postfix',
    '    if c is a number, push(c)',
    '    else',
    '      b = pop(), a = pop()',
    '      push(a c b)',
    '  return pop()',
  ],
  run,
  draw: drawDesk,
}
export default topic
